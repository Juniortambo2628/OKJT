<?php

namespace Tests\Feature;

use App\Models\Project;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** The studio says "project" about its own work; a client's own "case studies" stay. */
class ProjectWordingTest extends TestCase
{
    use RefreshDatabase;

    public function test_saved_words_say_project(): void
    {
        SiteSetting::updateOrCreate(['key' => 'terms_content'], ['value' => 'Reports, case studies, software. See a Case Study.', 'type' => 'text', 'group' => 'legal']);
        SiteSetting::updateOrCreate(['key' => 'kevins_words'], ['value' => 'Written in the dashboard', 'type' => 'text', 'group' => 'legal']);
        $own = Project::updateOrCreate(['slug' => 'okjtech-portfolio'], ['title' => 'OKJTech', 'type' => 'client', 'description' => 'The studio', 'methodology' => 'Every project has its own case study, with screens.']);
        $client = Project::updateOrCreate(['slug' => 'nissi-insights'], ['title' => 'Nissi Insights', 'type' => 'client', 'description' => 'A site with insights and case studies.']);

        (require database_path('migrations/2026_12_29_000002_projects_not_case_studies.php'))->up();

        $this->assertSame('Reports, projects, software. See a Project.', SiteSetting::where('key', 'terms_content')->value('value'));
        $this->assertSame('Written in the dashboard', SiteSetting::where('key', 'kevins_words')->value('value'));
        $this->assertSame('Every project has its own page, with screens.', $own->fresh()->methodology);
        $this->assertStringContainsString('case studies', $client->fresh()->description);
    }
}
