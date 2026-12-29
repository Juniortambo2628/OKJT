<?php

namespace Tests\Feature;

use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DashboardScreensTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_new_screens_follow_the_pictures_already_there_once(): void
    {
        Project::updateOrCreate(['slug' => 'najenga'], ['type' => 'flagship', 'title' => 'Najenga', 'is_active' => true, 'gallery' => ['/storage/uploads/own.webp']]);

        $migration = require database_path('migrations/2026_12_29_000001_dashboard_screens.php');
        $migration->up();
        $migration->up();

        $this->assertSame(
            ['/storage/uploads/own.webp', '/assets/images/work/najenga/06.webp', '/assets/images/work/najenga/07.webp'],
            Project::where('slug', 'najenga')->firstOrFail()->gallery,
        );
    }

    public function test_every_new_screen_is_a_file(): void
    {
        $migration = require database_path('migrations/2026_12_29_000001_dashboard_screens.php');
        foreach ($migration::SCREENS as $slug => $numbers) {
            foreach ($numbers as $n) {
                $this->assertFileExists(base_path("../web/public/assets/images/work/{$slug}/{$n}.webp"));
            }
        }
    }
}
