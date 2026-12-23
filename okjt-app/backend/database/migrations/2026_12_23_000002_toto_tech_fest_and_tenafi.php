<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

/**
 * Two corrections from Kevin (23 December 2026):
 *
 * - The Toto Tech Fest hackathon, Hatua's first event: 75 children in 12
 *   teams (his portfolio, December 2026), where the case study and the
 *   article said "more than 60".
 * - Tena: four screens of the live site come first in its gallery, and its
 *   links go to tena-fi.com. tena.host no longer exists.
 *
 * Only the old phrases and the old address change; words written in the
 * dashboard since stay.
 */
return new class extends Migration
{
    public const PHRASES = [
        'More than 60 students worked in teams with a mentor each, five' => '75 children worked in 12 teams with mentors, five',
        'More than 60 students took part in the GenAlpha Hackathon. They worked in teams, each with a mentor, and five' => '75 children took part in the GenAlpha Hackathon. They worked in 12 teams with mentors, and five',
        'More than 60 teenagers spent' => 'Seventy-five teenagers spent',
        'Tena is live at tena.host' => 'Tena is live at tena-fi.com',
        'Live at tena.host' => 'Live at tena-fi.com',
    ];

    public function up(): void
    {
        $this->reword('projects', ['outcome', 'description'], ['hatua', 'tena']);
        $this->reword('insights', ['excerpt', 'content']);

        DB::table('projects')->where('slug', 'tena')->whereIn('url', ['https://tena.host', 'https://tena.host/'])->update(['url' => 'https://tena-fi.com']);
        DB::table('clients')->whereIn('website', ['https://tena.host', 'https://tena.host/'])->update(['website' => 'https://tena-fi.com']);

        $tena = DB::table('projects')->where('slug', 'tena')->first(['id', 'gallery']);
        if ($tena) {
            $existing = array_values(array_filter((array) json_decode($tena->gallery ?? '[]', true), fn ($v) => is_string($v) && trim($v) !== ''));
            $live = array_map(fn ($n) => "/assets/images/work/tena/{$n}.webp", range(10, 13));
            DB::table('projects')->where('id', $tena->id)->update([
                'gallery' => json_encode(array_values(array_unique([...$live, ...$existing]))),
                'updated_at' => now(),
            ]);
        }

        Cache::flush();
    }

    public function down(): void
    {
        // Corrected facts and added pictures stay.
    }

    private function reword(string $table, array $columns, ?array $slugs = null): void
    {
        $rows = DB::table($table)->when($slugs, fn ($q) => $q->whereIn('slug', $slugs))->get(['id', ...$columns]);
        foreach ($rows as $row) {
            $changes = [];
            foreach ($columns as $column) {
                $new = strtr((string) $row->{$column}, self::PHRASES);
                if ($new !== (string) $row->{$column}) {
                    $changes[$column] = $new;
                }
            }
            if ($changes) {
                DB::table($table)->where('id', $row->id)->update($changes + ['updated_at' => now()]);
            }
        }
    }
};
