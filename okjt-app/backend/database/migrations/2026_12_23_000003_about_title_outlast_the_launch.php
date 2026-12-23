<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * The home page's "About" headline, stronger (Kevin, 23 December 2026). Only
 * the line it replaces changes; words written in the dashboard since stay.
 */
return new class extends Migration
{
    public const OLD = "Big platforms.\nOne accountable team.";

    public const NEW = "Big platforms.\nBuilt to outlast\nthe launch.";

    public function up(): void
    {
        $this->swap(self::OLD, self::NEW);
    }

    public function down(): void
    {
        $this->swap(self::NEW, self::OLD);
    }

    private function swap(string $from, string $to): void
    {
        // A browser form saves its line endings as \r\n.
        $value = (string) DB::table('site_settings')->where('key', 'about_title')->value('value');
        if (trim(str_replace("\r\n", "\n", $value)) === $from) {
            DB::table('site_settings')->where('key', 'about_title')->update(['value' => $to, 'updated_at' => now()]);
            Cache::forget('site_settings_grouped');
        }
    }
};
