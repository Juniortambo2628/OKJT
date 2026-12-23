<?php

namespace Tests\Feature;

use App\Models\Project;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

/** The hackathon's figure and Tena's live site, corrected where the old ones stood. */
class TotoTechFestAndTenaFiTest extends TestCase
{
    use RefreshDatabase;

    private function runMigration(): void
    {
        (require database_path('migrations/2026_12_23_000002_toto_tech_fest_and_tenafi.php'))->up();
    }

    public function test_hatua_says_75_children_everywhere(): void
    {
        $this->assertStringContainsString('75 children worked in 12 teams', Project::where('slug', 'hatua')->value('outcome'));
        foreach (DB::table('insights')->get(['excerpt', 'content']) as $article) {
            $this->assertStringNotContainsString('More than 60', $article->excerpt.$article->content);
        }
    }

    public function test_tena_leads_with_its_live_site_and_links_to_it(): void
    {
        Project::updateOrCreate(['slug' => 'tena'], [
            'type' => 'flagship', 'title' => 'Tena', 'is_active' => true, 'url' => 'https://tena.host',
            'outcome' => '<p>Tena is live at tena.host and growing.</p>', 'gallery' => ['/assets/images/work/tena/01.webp', '/storage/own.webp'],
        ]);

        $this->runMigration();
        $this->runMigration();

        $tena = Project::where('slug', 'tena')->first();
        $this->assertSame('https://tena-fi.com', $tena->url);
        $this->assertStringContainsString('live at tena-fi.com', $tena->outcome);
        $this->assertSame('/assets/images/work/tena/10.webp', $tena->gallery[0]);
        $this->assertCount(6, $tena->gallery);
        foreach (range(10, 13) as $n) {
            $this->assertFileExists(base_path("../web/public/assets/images/work/tena/{$n}.webp"));
        }
    }

    public function test_an_address_set_in_the_dashboard_stays(): void
    {
        Project::updateOrCreate(['slug' => 'tena'], ['type' => 'flagship', 'title' => 'Tena', 'is_active' => true, 'url' => 'https://example.com']);

        $this->runMigration();

        $this->assertSame('https://example.com', Project::where('slug', 'tena')->value('url'));
    }
}
