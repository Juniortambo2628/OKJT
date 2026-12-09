<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Okjt\Kit\Messaging\MessageLog;
use Okjt\Kit\Messaging\WhatsApp\CloudApiGateway;
use Okjt\Kit\Messaging\WhatsApp\FakeWhatsAppGateway;
use Okjt\Kit\Messaging\WhatsApp\LogGateway;
use Okjt\Kit\Messaging\WhatsApp\SendWhatsApp;
use Okjt\Kit\Messaging\WhatsApp\WhatsApp;
use Okjt\Kit\Messaging\WhatsApp\WhatsAppCheck;
use Okjt\Kit\Messaging\WhatsApp\WhatsAppException;
use Okjt\Kit\Messaging\WhatsApp\WhatsAppGateway;
use Okjt\Kit\Tests\Fixtures\Project;
use Okjt\Kit\Tests\TestCase;

/** WhatsApp template messages, lifted from Wisdom Nursery's alerts with its tests. */
class WhatsAppTest extends TestCase
{
    private FakeWhatsAppGateway $fake;

    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $app['config']->set('okjt.switches', ['whatsapp' => ['label' => 'WhatsApp messages', 'default' => true]]);
        $app['config']->set('okjt.whatsapp.templates', ['order_paid' => 'new_order_alert']);
    }

    protected function setUp(): void
    {
        parent::setUp();
        $this->app->instance(WhatsAppGateway::class, $this->fake = new FakeWhatsAppGateway);
    }

    private function whatsapp(): WhatsApp
    {
        return app(WhatsApp::class);
    }

    public function test_a_template_is_sent_under_its_approved_name_and_logged(): void
    {
        $order = Project::create(['name' => 'Order', 'slug' => 'order-1']);

        $log = $this->whatsapp()->send('0712 345 678', 'order_paid', ['WPN-1', 'KES 1,200'], null, $order, 'Order WPN-1 paid: KES 1,200');

        $this->assertSame([['to' => '254712345678', 'template' => 'new_order_alert', 'params' => ['WPN-1', 'KES 1,200'], 'language' => 'en']], $this->fake->sent);
        $this->assertSame(['whatsapp', '254712345678', 'order_paid', 'sent', 'wamid.fake-1', 'Order WPN-1 paid: KES 1,200'], [$log->channel, $log->recipient, $log->event, $log->status, $log->provider_message_id, $log->body]);
        $this->assertTrue($log->subject->is($order));
        $this->assertSame('quote_requested', WhatsApp::template('quote_requested'));
    }

    public function test_the_log_gateway_records_messages_as_logged_until_meta_approves_the_template(): void
    {
        $this->app->instance(WhatsAppGateway::class, new LogGateway);

        $log = $this->whatsapp()->send('+254712345678', 'order_paid', ['WPN-1']);

        $this->assertSame([MessageLog::LOGGED, 'new_order_alert: WPN-1'], [$log->status, $log->body]);
        $this->assertFalse($this->whatsapp()->isReady());
    }

    public function test_the_cloud_api_gets_the_template_with_parameters_made_safe(): void
    {
        config(['okjt.whatsapp.token' => 't', 'okjt.whatsapp.phone_number_id' => '123']);
        Http::fake(['graph.facebook.com/*' => Http::response(['messages' => [['id' => 'wamid.1']]])]);

        $id = (new CloudApiGateway)->sendTemplate('+254712345678', 'new_order_alert', ["Two\n\ttrays   of\nmint", 'KES 1,200'], 'en');

        $this->assertSame('wamid.1', $id);
        Http::assertSent(function (Request $request) {
            return $request->url() === 'https://graph.facebook.com/v21.0/123/messages'
                && $request->hasHeader('Authorization', 'Bearer t')
                && $request['to'] === '254712345678'
                && $request['template']['name'] === 'new_order_alert'
                && $request['template']['language'] === ['code' => 'en']
                && $request['template']['components'][0]['parameters'] === [['type' => 'text', 'text' => 'Two trays of mint'], ['type' => 'text', 'text' => 'KES 1,200']];
        });
    }

    public function test_meta_refusing_is_logged_as_failed_and_thrown_so_the_job_retries(): void
    {
        config(['okjt.whatsapp.token' => 't', 'okjt.whatsapp.phone_number_id' => '123']);
        Http::fake(['graph.facebook.com/*' => Http::response(['error' => ['message' => 'Template name does not exist']], 400)]);
        $this->app->instance(WhatsAppGateway::class, new CloudApiGateway);

        try {
            $this->whatsapp()->send('0712345678', 'order_paid', ['WPN-1']);
            $this->fail('Expected WhatsAppException');
        } catch (WhatsAppException $e) {
            $this->assertSame('WhatsApp not sent: Template name does not exist', $e->getMessage());
        }
        $this->assertSame(['failed', 'WhatsApp not sent: Template name does not exist'], [MessageLog::sole()->status, MessageLog::sole()->error]);
    }

    public function test_switched_off_not_set_up_or_a_bad_number_is_logged_and_not_sent(): void
    {
        $this->assertSame('failed', $this->whatsapp()->send('call me', 'order_paid')->status);

        $this->fake->configured = false;
        $this->assertSame("WhatsApp isn't set up.", $this->whatsapp()->send('0712345678', 'order_paid')->error);

        config(['okjt.switches' => []]);
        $this->assertSame(['skipped', 'WhatsApp is switched off.'], [($l = $this->whatsapp()->send('0712345678', 'order_paid'))->status, $l->error]);
        $this->assertSame([], $this->fake->sent);
    }

    public function test_cloud_gateway_without_keys_is_not_configured(): void
    {
        $this->assertFalse((new CloudApiGateway)->isConfigured());
        $this->expectException(WhatsAppException::class);
        (new CloudApiGateway)->sendTemplate('254712345678', 'x', [], 'en');
    }

    public function test_queue_dispatches_the_job_which_sends(): void
    {
        Queue::fake();
        $this->whatsapp()->queue('0712345678', 'order_paid', ['WPN-1'], 'order_paid');
        Queue::assertPushed(SendWhatsApp::class, fn ($job) => $job->template === 'order_paid' && $job->tries === 3);

        (new SendWhatsApp('0712345678', 'order_paid', ['WPN-1']))->handle($this->whatsapp());
        $this->assertCount(1, $this->fake->sent);
    }

    public function test_the_log_gateway_is_the_default_until_the_config_says_otherwise(): void
    {
        (new \Okjt\Kit\KitServiceProvider($this->app))->register();
        $this->assertInstanceOf(LogGateway::class, app(WhatsAppGateway::class));
    }

    public function test_the_health_check_says_where_whatsapp_stands(): void
    {
        $check = fn () => app(WhatsAppCheck::class)(app(WhatsApp::class), app(WhatsAppGateway::class));

        $this->assertSame(['ok', 'Live; 0 sent in the last 24 hours.'], [$check()->status, $check()->message]);

        $this->fake->refuse = 'nope';
        try { $this->whatsapp()->send('0712345678', 'order_paid'); } catch (WhatsAppException) {}
        $this->assertSame('warning', $check()->status);

        $this->app->instance(WhatsAppGateway::class, new LogGateway);
        $this->assertSame('Logged only, until Meta approves the templates.', $check()->message);

        config(['okjt.switches' => []]);
        $this->assertSame('Switched off.', $check()->message);
    }
}
