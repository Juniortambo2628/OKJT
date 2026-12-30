<?php

namespace Okjt\Kit\Tests\Feature;

use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Schema;
use Okjt\Kit\Backups\BackupService;
use Okjt\Kit\Health\Check;
use Okjt\Kit\Health\Health;
use Okjt\Kit\Http\Controllers\HealthController;
use Okjt\Kit\Tests\TestCase;
use RuntimeException;

/** System health, lifted from Naoa's Test Lab (TestController::healthCheck). */
class HealthTest extends TestCase
{
    protected function defineRoutes($router): void
    {
        $router->get('/admin/health', HealthController::class);
    }

    protected function tearDown(): void
    {
        Health::forget();
        parent::tearDown();
    }

    public function test_the_kit_checks_answer_in_naoas_shape(): void
    {
        config(['mail.default' => 'log', 'cache.default' => 'array', 'queue.default' => 'sync']);
        $report = Health::run();

        $this->assertSame(['database', 'cache', 'mail', 'queue', 'storage', 'app'], array_keys($report['checks']), 'The scheduler check is off until asked for');
        $this->assertSame('ok', $report['checks']['database']['status']);
        $this->assertSame('ok', $report['checks']['cache']['status']);
        $this->assertSame('warning', $report['checks']['mail']['status'], 'The log mailer sends nothing');
        $this->assertStringContainsString('Nothing is sent', $report['checks']['mail']['message']);
        $this->assertSame('healthy', $report['status'], 'Warnings alone are healthy, as in Naoa');
        $this->assertArrayHasKey('timestamp', $report);
        $this->assertIsInt($report['checks']['database']['ms']);
    }

    public function test_a_project_adds_its_own_checks_and_counts(): void
    {
        Health::check('backups', fn () => Check::warning('No backup today'), label: 'Backups', group: 'Data');
        Health::check('wall', fn () => 'Token set');
        Health::check('sms', fn () => ['status' => 'ok', 'message' => 'Log mode']);
        Health::count('Guests', fn () => 42);

        $report = Health::run();
        $this->assertSame(['label' => 'Backups', 'group' => 'Data', 'status' => 'warning', 'message' => 'No backup today'],
            array_intersect_key($report['checks']['backups'], array_flip(['label', 'group', 'status', 'message'])));
        $this->assertSame(['ok', 'Token set'], [$report['checks']['wall']['status'], $report['checks']['wall']['message']]);
        $this->assertSame('ok', $report['checks']['sms']['status']);
        $this->assertSame(42, $report['counts']['Guests']);
    }

    public function test_a_broken_check_is_an_error_and_never_stops_the_others(): void
    {
        Health::check('first', fn () => throw new RuntimeException("Connection refused\n#0 stack line"));
        Health::check('second', fn () => true);
        Health::count('Broken', fn () => throw new RuntimeException('no table'));

        $report = Health::run();
        $this->assertSame('error', $report['checks']['first']['status']);
        $this->assertSame('Connection refused', $report['checks']['first']['message'], 'One line, no stack trace');
        $this->assertSame('ok', $report['checks']['second']['status']);
        $this->assertNull($report['counts']['Broken']);
        $this->assertSame('degraded', $report['status']);
    }

    public function test_a_critical_failure_is_down_and_the_endpoint_answers_503(): void
    {
        Health::check('payments', fn () => false, critical: true);
        $this->getJson('/admin/health')->assertStatus(503)->assertJsonPath('data.status', 'down');

        Health::forget('payments');
        $this->getJson('/admin/health')->assertOk()->assertJsonPath('success', true)->assertJsonPath('data.checks.database.status', 'ok');
    }

    public function test_the_database_check_is_critical(): void
    {
        config(['database.connections.broken' => ['driver' => 'sqlite', 'database' => '/nonexistent/dir/db.sqlite'], 'database.default' => 'broken']);
        try {
            $report = Health::run();
        } finally {
            config(['database.default' => 'testing']);
            DB::purge('broken');
        }
        $this->assertSame('error', $report['checks']['database']['status']);
        $this->assertSame('down', $report['status']);
    }

    public function test_the_defaults_can_be_chosen_and_replaced(): void
    {
        config(['okjt.health.defaults' => ['database', 'app']]);
        Health::check('app', fn () => Check::ok('Our own app check'));
        $report = Health::run();
        $this->assertSame(['database', 'app'], array_keys($report['checks']));
        $this->assertSame('Our own app check', $report['checks']['app']['message']);
    }

    public function test_debug_in_production_is_an_error(): void
    {
        app()->detectEnvironment(fn () => 'production');
        config(['app.debug' => true, 'okjt.health.defaults' => ['app']]);
        try {
            $this->assertSame('error', Health::run()['checks']['app']['status']);
        } finally {
            app()->detectEnvironment(fn () => 'testing');
        }
    }

    public function test_the_scheduler_check_reads_the_heartbeat(): void
    {
        config(['okjt.health.scheduler' => true, 'okjt.health.defaults' => ['scheduler']]);
        $this->assertSame('warning', Health::run()['checks']['scheduler']['status'], 'No heartbeat yet');

        Health::heartbeat();
        $this->assertSame('ok', Health::run()['checks']['scheduler']['status']);

        Cache::forever(Health::HEARTBEAT_KEY, now()->subMinutes(20)->toIso8601String());
        $this->assertSame('error', Health::run()['checks']['scheduler']['status']);
    }

    public function test_the_command_prints_the_checks_and_fails_on_an_error(): void
    {
        config(['okjt.health.defaults' => ['database']]);
        $this->artisan('okjt:health')->expectsOutputToContain('Database')->assertExitCode(0);

        Health::check('broken', fn () => false);
        $this->artisan('okjt:health')->assertExitCode(1);
        $this->artisan('okjt:health --json')->expectsOutputToContain('"status": "degraded"')->assertExitCode(1);
    }

    public function test_the_backups_check_says_when_the_nightly_backup_stops(): void
    {
        $storage = sys_get_temp_dir().'/okjt-health-'.uniqid();
        $this->app->useStoragePath($storage);
        config(['okjt.health.defaults' => ['backups']]);
        try {
            $this->assertSame([], Health::run()['checks'], 'Off until asked for');

            config(['okjt.health.backup_hours' => 26]);
            $this->assertSame('warning', Health::run()['checks']['backups']['status'], 'None yet');

            $name = app(BackupService::class)->create('scheduled')['name'];
            $this->assertSame('ok', Health::run()['checks']['backups']['status']);

            touch($storage.'/app/backups/'.$name, now()->subHours(30)->getTimestamp());
            $check = Health::run()['checks']['backups'];
            $this->assertSame(['error', 'Backups'], [$check['status'], $check['label']]);
        } finally {
            File::deleteDirectory($storage);
        }
    }

    public function test_the_queue_check_reads_the_projects_own_queue_table(): void
    {
        // Mkreativity's `jobs` are its workspaces, with dates of another kind.
        Schema::dropIfExists('jobs');
        Schema::create('jobs', function (Blueprint $t) {
            $t->id();
            $t->timestamps();
        });
        DB::table('jobs')->insert(['created_at' => '2026-01-01 08:00:00']);
        Schema::create('queue_jobs', function (Blueprint $t) {
            $t->id();
            $t->unsignedInteger('created_at');
        });
        config(['queue.default' => 'database', 'queue.connections.database.table' => 'queue_jobs', 'okjt.health.defaults' => ['queue']]);

        $check = Health::run()['checks']['queue'];
        $this->assertSame(['ok', '0 jobs waiting (database)'], [$check['status'], $check['message']]);
    }

    public function test_config_checks_are_invokable_classes(): void
    {
        config(['okjt.health.defaults' => [], 'okjt.health.checks' => ['wall' => WallTokenCheck::class]]);
        $this->assertSame('Wall token set', Health::run()['checks']['wall']['message']);
    }
}

class WallTokenCheck
{
    public function __invoke(): Check
    {
        return Check::ok('Wall token set');
    }
}
