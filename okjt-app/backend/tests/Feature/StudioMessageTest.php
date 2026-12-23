<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/** The message for bigger jobs, and words written in the dashboard left alone. */
class StudioMessageTest extends TestCase
{
    use RefreshDatabase;

    private const LIVE = [
        'hero_title_line1' => 'Engineering',
        'hero_rotating_words' => 'Health Systems,Marketplaces,Fintech,Legal Tech,Event Platforms',
        'hero_title_line2' => 'Built for Africa',
        'vp_section_tagline' => 'THE APPROACH',
        'insights_tagline' => 'INSIGHTS',
        'cta_badge' => 'GET IN TOUCH',
        'services_title' => 'Web applications, designed and built end to end.',
        'about_title' => "Design-led web engineering,\r\nbuilt around the people it serves.",
    ];

    private function runMigration(array $settings): void
    {
        foreach ($settings as $key => $value) {
            SiteSetting::updateOrCreate(['key' => $key], ['value' => $value, 'type' => 'text', 'group' => 'homepage']);
        }
        (require database_path('migrations/2026_12_23_000001_studio_message.php'))->up();
    }

    private function words(string $key): ?string
    {
        return SiteSetting::where('key', $key)->value('value');
    }

    public function test_the_live_words_become_the_new_message(): void
    {
        $this->runMigration(self::LIVE);

        $this->assertSame('The systems', $this->words('hero_title_line1'));
        $this->assertSame('', (string) $this->words('hero_rotating_words'));
        $this->assertSame('organisations run on.', $this->words('hero_title_line2'));
        $this->assertSame("Big platforms.\nOne accountable team.", $this->words('about_title'));
        $this->assertSame('The approach', $this->words('vp_section_tagline'));
        $this->assertSame('Insights', $this->words('insights_tagline'));
        $this->assertSame('Get in touch', $this->words('cta_badge'));
        $this->assertSame("From first brief\nto daily support.", $this->words('services_title'));
        $this->assertStringContainsString('One team', $this->words('hero_lead'));
    }

    public function test_a_headline_written_in_the_dashboard_stays_whole(): void
    {
        $this->runMigration(['hero_title_line2' => 'Written by Kevin'] + self::LIVE);

        $this->assertSame('Engineering', $this->words('hero_title_line1'));
        $this->assertSame(self::LIVE['hero_rotating_words'], $this->words('hero_rotating_words'));
        $this->assertSame('Written by Kevin', $this->words('hero_title_line2'));
    }

    public function test_the_about_headline_changes_unless_it_was_written_in_the_dashboard(): void
    {
        $migration = require database_path('migrations/2026_12_23_000003_about_title_outlast_the_launch.php');
        $set = fn (string $value) => SiteSetting::updateOrCreate(['key' => 'about_title'], ['value' => $value, 'type' => 'text', 'group' => 'about']);

        $set("Big platforms.\r\nOne accountable team.");
        $migration->up();
        $this->assertSame("Big platforms.\nBuilt to outlast\nthe launch.", $this->words('about_title'));

        $set('Written by Kevin');
        $migration->up();
        $this->assertSame('Written by Kevin', $this->words('about_title'));
    }
}
