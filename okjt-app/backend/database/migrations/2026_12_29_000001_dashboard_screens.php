<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Screens of the dashboards as they look now (Kevin, 29 December 2026), added
 * after the pictures already in each gallery. The refreshed ones replaced
 * their files under the same names, so they need nothing here. All of them
 * show invented example details.
 */
return new class extends Migration
{
    public const SCREENS = ['naoa' => ['07'], 'najenga' => ['06', '07'], 'tena' => ['14']];

    public function up(): void
    {
        foreach (self::SCREENS as $slug => $numbers) {
            $project = DB::table('projects')->where('slug', $slug)->first(['id', 'gallery']);
            if (! $project) {
                continue;
            }
            $existing = array_values(array_filter((array) json_decode($project->gallery ?? '[]', true), fn ($v) => is_string($v) && trim($v) !== ''));
            $new = array_map(fn ($n) => "/assets/images/work/{$slug}/{$n}.webp", $numbers);
            DB::table('projects')->where('id', $project->id)->update([
                'gallery' => json_encode(array_values(array_unique([...$existing, ...$new]))),
                'updated_at' => now(),
            ]);
        }

        Cache::flush();
    }

    public function down(): void
    {
        // Added pictures stay.
    }
};
