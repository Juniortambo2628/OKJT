<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Okjt\Kit\Health\Check;
use Okjt\Kit\Messaging\MessageLog;
use Okjt\Kit\Messaging\MessageLogRetention;
use Okjt\Kit\Messaging\Sms\AfricasTalkingGateway;
use Okjt\Kit\Messaging\Sms\FakeSmsGateway;
use Okjt\Kit\Messaging\Sms\SendSms;
use Okjt\Kit\Messaging\Sms\Sms;
use Okjt\Kit\Messaging\Sms\SmsCheck;
use Okjt\Kit\Messaging\Sms\SmsException;
use Okjt\Kit\Messaging\Sms\SmsGateway;
use Okjt\Kit\Tests\Fixtures\Project;
use Okjt\Kit\Tests\TestCase;

/** Text messages, lifted from Wisdom Nursery's alerts with its tests. */
class SmsTest extends TestCase
{
    private FakeSmsGateway $fake;

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $app['config']->set('okjt.switches', ['sms' => ['label' => 'Text messages', 'default' => true]]);
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->app->instance(SmsGateway::class, $this->fake = new FakeSmsGateway);
    }

    private function sms(): Sms
    {
        return app(Sms::class);
    }

    public function test_a_text_is_sent_and_logged_against_what_it_is_about(): void
    {
        $order = Project::create(['name' => 'Order', 'slug' => 'order-1']);

        $log = $this->sms()->send('0712 345 678', 'Your order is ready.', 'order_ready', $order);

        $this->assertSame([['phone' => '254712345678', 'message' => 'Your order is ready.']], $this->fake->sent);
        $this->assertSame(['sms', '254712345678', 'order_ready', 'sent', 'fake-sms-1'], [$log->channel, $log->recipient, $log->event, $log->status, $log->provider_message_id]);
        $this->assertTrue($log->subject->is($order));
    }

    public function test_numbers_are_read_in_the_usual_forms(): void
    {
        $this->assertSame(['254712345678', '254112345678', '254712345678', '447700900123', null, null], [
            Sms::number('0712345678'), Sms::number('+254 112 345 678'), Sms::number('712345678'),
            Sms::number('+44 7700 900123'), Sms::number('447700900123'), Sms::number('call me'),
        ]);
        $this->assertSame('failed', $this->sms()->send('call me', 'Hi')->status);
        $this->assertSame([], $this->fake->sent);
    }

    public function test_nothing_is_sent_while_sms_is_off_or_not_set_up(): void
    {
        config()->set('okjt.switches.sms.default', false);
        $off = $this->sms()->send('0712345678', 'Hi');
        $this->assertFalse($this->sms()->isReady());

        config()->set('okjt.switches.sms.default', true);
        $this->fake->configured = false;
        $unset = $this->sms()->send('0712345678', 'Hi');

        $this->assertSame([['skipped', 'SMS is switched off.'], ['skipped', "SMS isn't set up."]], [[$off->status, $off->error], [$unset->status, $unset->error]]);
        $this->assertSame([], $this->fake->sent);
    }

    public function test_an_undeclared_switch_reads_as_off(): void
    {
        config()->set('okjt.switches', []);
        $this->assertSame('skipped', $this->sms()->send('0712345678', 'Hi')->status);
    }

    public function test_a_refused_text_is_logged_as_failed_and_thrown_so_the_queue_retries(): void
    {
        $this->fake->refuse = 'InvalidSenderId';
        try {
            $this->sms()->send('0712345678', 'Hi');
            $this->fail('No exception.');
        } catch (SmsException $e) {
            $this->assertSame('InvalidSenderId', $e->getMessage());
        }
        $this->assertSame(['failed', 'InvalidSenderId'], [MessageLog::sole()->status, MessageLog::sole()->error]);
    }

    public function test_queued_texts_go_out_after_the_transaction_with_retries(): void
    {
        Queue::fake();
        $this->sms()->queue('0712345678', 'Hi', 'quote_sent');
        Queue::assertPushed(SendSms::class, fn (SendSms $job) => $job->phone === '0712345678' && $job->event === 'quote_sent' && $job->tries === 3 && $job->afterCommit === true);

        (new SendSms('0712345678', 'Hi', 'quote_sent'))->handle($this->sms());
        $this->assertCount(1, $this->fake->sent);
    }

    public function test_africas_talking_is_called_as_wisdom_called_it(): void
    {
        config()->set('okjt.sms.api_key', 'k');
        config()->set('okjt.sms.sender_id', 'WISDOM');
        Http::fake(['*/version1/messaging' => Http::sequence()
            ->push(['SMSMessageData' => ['Recipients' => [['status' => 'Success', 'messageId' => 'ATX1']]]], 201)
            ->push(['SMSMessageData' => ['Message' => 'InvalidSenderId', 'Recipients' => []]], 400)]);

        $this->assertSame('ATX1', (new AfricasTalkingGateway)->send('254712345678', 'Hi'));
        Http::assertSent(fn ($r) => $r->url() === 'https://api.sandbox.africastalking.com/version1/messaging'
            && $r->header('apiKey') === ['k'] && $r['to'] === '+254712345678' && $r['from'] === 'WISDOM' && $r['username'] === 'sandbox');

        config()->set('okjt.sms.env', 'production');
        $this->expectExceptionMessage('SMS not sent: InvalidSenderId');
        (new AfricasTalkingGateway)->send('254712345678', 'Hi');
    }

    public function test_the_config_names_the_gateway_and_no_keys_means_not_set_up(): void
    {
        $this->app->forgetInstance(SmsGateway::class);
        $this->app->offsetUnset(SmsGateway::class);
        (new \Okjt\Kit\KitServiceProvider($this->app))->register();
        $this->assertInstanceOf(AfricasTalkingGateway::class, app(SmsGateway::class));

        config()->set('okjt.sms.api_key', null);
        $this->assertFalse(app(SmsGateway::class)->isConfigured());
    }

    public function test_the_log_is_cleared_after_keep_days(): void
    {
        MessageLog::create(['channel' => 'sms', 'recipient' => '254712345678', 'status' => 'sent', 'created_at' => now()->subDays(400)]);
        MessageLog::create(['channel' => 'sms', 'recipient' => '254712345679', 'status' => 'sent']);

        $rule = new MessageLogRetention;
        $this->assertSame(['365 days after they were sent', 1], [$rule->period(), $rule->due()]);
        $this->assertSame(1, $rule->purge());
        $this->assertSame('254712345679', MessageLog::sole()->recipient);

        config()->set('okjt.messaging.keep_days', null);
        $this->assertSame([null, 0], [$rule->period(), $rule->due()]);
    }

    public function test_the_health_check_says_whether_texts_go_out(): void
    {
        $check = fn () => app(SmsCheck::class)(app(Sms::class), app(SmsGateway::class));

        $this->assertSame(['ok', 'Sandbox: texts reach the simulator only.'], [$check()->status, $check()->message]);
        $this->fake->refuse = 'Down';
        try { $this->sms()->send('0712345678', 'Hi'); } catch (SmsException) {}
        $this->assertSame('warning', $check()->status);
        $this->fake->configured = false;
        $this->assertSame("Switched on but not set up: no texts go out.", $check()->message);
        config()->set('okjt.switches.sms.default', false);
        $this->assertSame(['ok', 'Switched off.'], [$check()->status, $check()->message]);
    }
}
