<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Mkreativity, a new flagship (2026-12-21): one link and one signed licence
 * for every shoot and brand deal. In development; the public site and the job
 * tools are live at mkreativity.okjtech.co.ke, and the legal side (the licence
 * and release wording, how documents are issued) is with an advocate for
 * review. The copy keeps to what is built and confirmed; what waits on the
 * review is named as waiting. Twelve screens, all from a local copy with its
 * invented demo job ("Coastal Linen (example)"), no real people's details.
 * Facts from documentation/FLAGSHIPS.md.
 *
 * The project is inserted if missing; if a "mkreativity" row exists (made from
 * the dashboard), only its copy is updated and its pictures are added after
 * any already there. No article yet.
 */
return new class extends Migration
{
    private const SHOTS = '/assets/images/work/mkreativity';

    public function up(): void
    {
        if (! Schema::hasTable('projects')) {
            return;
        }

        $now = now();
        $shots = array_map(fn ($n) => sprintf('%s/%02d.webp', self::SHOTS, $n), range(1, 12));
        $row = DB::table('projects')->where('slug', 'mkreativity')->first(['id', 'gallery']);

        if ($row) {
            $existing = array_values(array_filter((array) json_decode($row->gallery ?? '[]', true), fn ($v) => is_string($v) && trim($v) !== ''));
            DB::table('projects')->where('id', $row->id)->update(self::copy() + [
                'gallery' => json_encode(array_values(array_unique([...$existing, ...$shots]))),
                'updated_at' => $now,
            ]);
        } else {
            $order = (int) DB::table('projects')->where('type', 'flagship')->max('order') + 1;
            DB::table('projects')->insert(self::copy() + [
                'type' => 'flagship',
                'slug' => 'mkreativity',
                'title' => 'Mkreativity',
                'client_name' => null,
                'image' => self::SHOTS.'/01.webp',
                'bg_image' => self::SHOTS.'/01.webp',
                'logo' => self::SHOTS.'/logo.png',
                'gallery' => json_encode($shots),
                'url' => 'https://mkreativity.okjtech.co.ke',
                'is_active' => true,
                'is_featured' => false,
                'order' => $order,
                'created_at' => $now,
                'updated_at' => $now,
            ]);
        }

        Cache::flush();
    }

    public function down(): void
    {
        // Content is not removed.
    }

    /** The write-up, in the fields the project page reads (see 2026_09_21_120000's mapping). */
    private static function copy(): array
    {
        return [
            'tagline' => 'One link and one signed licence for every shoot and brand deal.',
            'category' => 'Creative economy, Licensing, Data protection',
            'technologies' => json_encode(['Laravel', 'React', 'Vite', 'MySQL', 'OKJT kit', 'Tailwind CSS', 'Framer Motion', 'TanStack Query', 'One-time sign-in codes', 'SHA-256 signing records', 'Encrypted personal data', 'Laravel scheduler', 'PHPUnit', 'Vitest', 'GitHub Actions', 'HestiaCP']),
            'focus_areas' => json_encode(['One link and one licence for each job', 'Signing on a phone, with a proof record', 'Fees, payments and renewals on record']),
            'description' => 'Mkreativity gives every shoot and brand deal one link and one signed licence: who appears in the work, where it may run, for how long and for what pay. Models, creators, crew, the brand and any agency see the same plan and sign on their phones, and the brand pays each person directly. It is in development: the site and the job tools are live, and an advocate is reviewing the licence wording.',
            'problem' => '<p>In Kenya, most shoots and brand deals are agreed in chats and calls. Where the work will run and for how long, who pays and when, whether the music in the frame is cleared, and what the fee covers: these are rarely written down in one place that everyone has read. The people in front of the camera carry most of the cost when they are not. Looking at the law, the platforms and the pay, the same few gaps came up again and again. A plan everyone reads before the shoot, and signs on their phone, closes most of them.</p>',
            'methodology' => '<p>One job, one link, and a screen for each person on it:</p><ul><li><strong>The job\'s link.</strong> The brief, where the work may run (platforms, countries and dates), the call sheet and how many people are on the job. Names, contacts and fees stay inside the job.</li><li><strong>People and fees.</strong> The brand, any agency, the models, creators and crew, each with a day rate and a usage fee shown apart, the tax the brand deducts and a date to be paid by. Each person sees their own fee, never anyone else\'s.</li><li><strong>Signing with a proof record.</strong> Everyone signs from their link with a one-time code. Each signature keeps who signed, when, on which device, and a fingerprint of exactly what they were shown. A change to the plan makes a new version; a signed version never changes.</li><li><strong>Releases and the extras.</strong> The brief says what the work is for, and each person says what is recorded of them: photos, video, voice or their name. AI copies of a face or voice are off unless the brief asks, and then each person chooses yes or no as they sign. Every track, place and artwork in the frame is marked clear, ask or replace, and "clear" needs proof.</li><li><strong>Paid, then paid again.</strong> Mkreativity never holds money. The brand pays each person directly, on the M-Pesa number they give themselves, and the payment is recorded. Thirty days before a licence ends, both sides are reminded, with the agreed renewal fee, so the brand renews or the work comes down.</li><li><strong>The shoot day.</strong> A phone page with what is happening now and next, what each person still has to do, and who to call on set.</li></ul><p>Personal details are kept to the people who need them: M-Pesa numbers are encrypted, the contact on set\'s number is masked until someone on the job asks for it, and each person reads only their own release. Anyone can ask for their details to be deleted; they come off every job, and the licences they signed stay as signed.</p>',
            'outcome' => '<p>Mkreativity is in development. The public site is live at mkreativity.okjtech.co.ke, and the job tools above are built, tested and running there. Before the first real job is signed, an advocate is reviewing the legal side: the wording of the licence and the releases, and how the signed documents are issued. Until then the signing screens carry example wording. Anyone can already check a licence by its number, to see whether the work may run, where and until when.</p><p>Waiting on the same review: a plain-words assistant for the licence, consent by QR code at events, a check that reads a brand contract in plain words before you agree to it, and pricing. Each is named on the site as not open yet.</p><p>The aim is simple: everyone in the frame knows where their work will run, for how long and for what pay, before the camera comes out, and is paid again when it runs longer.</p>',
        ];
    }
};
