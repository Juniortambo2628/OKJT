<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The message for bigger jobs (Kevin, 23 December 2026): "The systems
 * organisations run on.", with the studio look on the home page. Each line
 * changes only while it still holds the words before it, so anything written
 * in the dashboard since stays. The words under the headline are a new
 * setting (hero_lead).
 */
return new class extends Migration
{
    /** key => [old value, new value] */
    public const WORDS = [
        'hero_title_line1' => ['Engineering', 'The systems'],
        'hero_rotating_words' => ['Health Systems,Marketplaces,Fintech,Legal Tech,Event Platforms', ''],
        'hero_title_line2' => ['Built for Africa', 'organisations run on.'],
        // No capitals anywhere.
        'vp_section_tagline' => ['THE APPROACH', 'The approach'],
        'insights_tagline' => ['INSIGHTS', 'Insights'],
        'cta_badge' => ['GET IN TOUCH', 'Get in touch'],
        'services_title' => ['Web applications, designed and built end to end.', "From first brief\nto daily support."],
        'about_title' => ["Design-led web engineering,\nbuilt around the people it serves.", "Big platforms.\nOne accountable team."],
        'about_story' => [
            'OKJTechnologies is a web engineering studio in Nairobi. It takes projects from first idea to a live, supported platform: planning, interface design, engineering, launch and ongoing administration. The work spans hospitals, law firms, construction teams, event companies, nonprofits and online stores.',
            'OKJTechnologies is a product engineering studio in Nairobi. It takes platforms from the first idea to daily use: planning, interface design, engineering, launch and ongoing support. The work spans hospitals, law firms, construction teams, event companies, nonprofits and online stores.',
        ],
        'company_tagline' => [
            'Design-led web engineering from Nairobi. Web applications for health, legal, commerce, events and nonprofit organisations, designed and built end to end.',
            'The systems organisations run on. Platforms for hospitals, law firms, builders, events and online businesses, planned, built and run by one team in Nairobi.',
        ],
    ];

    public const LEAD = 'We plan, build and run platforms for hospitals, law firms, builders and events across Africa. One team, from the first brief to daily support.';

    public function up(): void
    {
        $now = now();
        // The headline is one sentence over three settings: all of it changes, or none.
        $headline = ['hero_title_line1', 'hero_rotating_words', 'hero_title_line2'];
        $own = collect($headline)->contains(fn ($key) => $this->value($key) !== self::WORDS[$key][0]);

        foreach (self::WORDS as $key => [$old, $new]) {
            if ($own && in_array($key, $headline, true)) {
                continue;
            }
            if ($this->value($key) === $old) {
                DB::table('site_settings')->where('key', $key)->update(['value' => $new, 'updated_at' => $now]);
            }
        }

        if (! DB::table('site_settings')->where('key', 'hero_lead')->exists()) {
            DB::table('site_settings')->insert(['key' => 'hero_lead', 'value' => self::LEAD, 'type' => 'textarea', 'group' => 'homepage', 'created_at' => $now, 'updated_at' => $now]);
        }

        Cache::forget('site_settings_grouped');
    }

    public function down(): void
    {
        foreach (self::WORDS as $key => [$old, $new]) {
            if ($this->value($key) === $new) {
                DB::table('site_settings')->where('key', $key)->update(['value' => $old]);
            }
        }
        DB::table('site_settings')->where('key', 'hero_lead')->where('value', self::LEAD)->delete();
        Cache::forget('site_settings_grouped');
    }

    /** A setting's words, with the line endings a browser form saves made plain. */
    private function value(string $key): ?string
    {
        $value = DB::table('site_settings')->where('key', $key)->value('value');

        return $value === null ? null : trim(str_replace("\r\n", "\n", $value));
    }
};
