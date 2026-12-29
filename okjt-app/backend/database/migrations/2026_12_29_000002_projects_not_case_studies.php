<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * The studio calls its work "projects", never "case studies" (Kevin, 29
 * December 2026). Its own words saved in the dashboard: the settings (the
 * terms among them) and the studio's own entry. A client's site that has a
 * "case studies" section keeps the name: that is what was built.
 */
return new class extends Migration
{
    private const WORDS = [
        'its own case study' => 'its own page',
        'Case Studies' => 'Projects', 'Case studies' => 'Projects', 'case studies' => 'projects',
        'Case Study' => 'Project', 'Case study' => 'Project', 'case study' => 'project',
    ];

    public function up(): void
    {
        if (Schema::hasTable('site_settings')) {
            $this->say(DB::table('site_settings')->where('value', 'like', '%case stud%'), ['value']);
        }
        if (Schema::hasTable('projects')) {
            $this->say(DB::table('projects')->where('slug', 'okjtech-portfolio'), ['tagline', 'description', 'problem', 'methodology', 'outcome']);
        }

        Cache::flush();
    }

    public function down(): void
    {
        // Copy is not reversed.
    }

    private function say($rows, array $columns): void
    {
        $table = $rows->from;
        foreach ($rows->get(['id', ...$columns]) as $row) {
            $was = array_filter(array_diff_key((array) $row, ['id' => 0]), 'is_string');
            $now = array_map(fn ($text) => strtr($text, self::WORDS), $was);
            if ($now !== $was) {
                DB::table($table)->where('id', $row->id)->update($now);
            }
        }
    }
};
