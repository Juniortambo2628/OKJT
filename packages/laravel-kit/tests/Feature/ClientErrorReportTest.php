<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Support\Facades\Log;
use Mockery;
use Okjt\Kit\Http\Controllers\ClientErrorController;
use Okjt\Kit\Tests\TestCase;

/**
 * Lifted from TFE (tests/Feature/ClientErrorReportTest.php): browser error
 * reports are stored stripped, never from the pages a project names, and
 * throttled.
 */
class ClientErrorReportTest extends TestCase
{
    protected function defineEnvironment($app): void
    {
        parent::defineEnvironment($app);
        $app['config']->set('okjt.client_errors.skip_paths', ['fan/bank-savings', 'sandbox-bank']);
    }

    protected function defineRoutes($router): void
    {
        $router->post('/client-errors', [ClientErrorController::class, 'store'])->middleware('throttle:30,1');
    }

    public function test_a_report_is_logged_with_paths_only(): void
    {
        $channel = Mockery::mock();
        $channel->shouldReceive('warning')->once()->withArgs(function ($message, $context) {
            return $message === 'x is undefined'
                && $context['page'] === '/fan/bookings/9'
                && $context['source'] === '/build/assets/app.js'
                && ! str_contains(json_encode($context), 'secret-token');
        });
        Log::shouldReceive('channel')->with('okjt_client')->andReturn($channel);

        $this->postJson('/client-errors', [
            'message' => 'x is undefined',
            'page' => 'https://tfe.test/fan/bookings/9?token=secret-token#pay',
            'source' => 'https://tfe.test/build/assets/app.js?v=secret-token',
            'kind' => 'error',
        ])->assertNoContent();
    }

    public function test_the_user_is_an_id_never_a_name_or_email(): void
    {
        $user = $this->person('dee@example.com');
        $channel = Mockery::mock();
        $channel->shouldReceive('warning')->once()->withArgs(fn ($m, $context) => $context['user_id'] === $user->id
            && ! str_contains(json_encode($context), 'dee@example.com'));
        Log::shouldReceive('channel')->andReturn($channel);

        $this->actingAs($user)->postJson('/client-errors', ['message' => 'boom'])->assertNoContent();
    }

    public function test_nothing_from_the_skipped_pages_is_kept(): void
    {
        Log::shouldReceive('channel')->never();

        $this->postJson('/client-errors', [
            'message' => 'boom',
            'page' => 'https://tfe.test/fan/bank-savings/3',
        ])->assertNoContent();
    }

    public function test_reports_are_throttled_per_client(): void
    {
        Log::shouldReceive('channel')->andReturn(Mockery::mock(['warning' => null]));

        for ($i = 0; $i < 30; $i++) {
            $this->post('/client-errors', ['message' => "e{$i}"], ['Accept' => 'application/json'])->assertNoContent();
        }

        $this->post('/client-errors', ['message' => 'one more'], ['Accept' => 'application/json'])->assertStatus(429);
    }

    public function test_the_kit_adds_a_seven_day_log_file_unless_the_project_has_one(): void
    {
        $this->assertSame('daily', config('logging.channels.okjt_client.driver'));
        $this->assertSame(7, config('logging.channels.okjt_client.days'));
        $this->assertStringEndsWith('client-errors.log', config('logging.channels.okjt_client.path'));
    }

    /** An error's own words can carry a link's signature or what someone typed. */
    public function test_links_and_email_addresses_inside_the_words_are_cleaned(): void
    {
        $this->assertSame(
            'Failed to load img: https://x.test/photos/9.jpg',
            ClientErrorController::clean('Failed to load img: https://x.test/photos/9.jpg?expires=1&signature=abc:def'),
        );
        $this->assertSame(
            "at pay (https://x.test/app.js:12:5)\nsave@https://x.test/b.js:3:9",
            ClientErrorController::clean("at pay (https://x.test/app.js?v=secret:12:5)\nsave@https://x.test/b.js#secret:3:9"),
        );
        $this->assertSame('GET /api/files/3 failed', ClientErrorController::clean('GET /api/files/3?token=secret&x[]=1 failed'));
        $this->assertSame('[email] is not a number, [email]', ClientErrorController::clean('ann.w+1@example.co.ke is not a number, ann%40example.com'));
        $this->assertSame('a ? b : c is undefined, react-dom@19.2.0', ClientErrorController::clean('a ? b : c is undefined, react-dom@19.2.0'));
    }

    public function test_the_log_gets_the_cleaned_words(): void
    {
        $channel = Mockery::mock();
        $channel->shouldReceive('warning')->once()->withArgs(fn ($message, $context) => ! str_contains($message.json_encode($context), 'secret')
            && ! str_contains($message.json_encode($context), 'dee@'));
        Log::shouldReceive('channel')->andReturn($channel);

        $this->postJson('/client-errors', [
            'message' => 'No guest dee@example.com at https://x.test/i?token=secret',
            'stack' => "Error\n at https://x.test/app.js?token=secret:1:2",
        ])->assertNoContent();
    }
}
