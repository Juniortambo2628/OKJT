<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Hatua, a new flagship (2026-12-15): the hackathon platform first built for
 * Lawyers Hub's GenAlpha Hackathon at the Toto Tech Fest (Africa Law Tech
 * Festival, 13 December 2026), now live for any school or programme at
 * hatua.okjtech.co.ke. The project with its write-up, cover, logo and twelve
 * screens (01 and 11 from the live product page; the rest recorded in a local copy of Hatua
 * with its sample data, no real participants), and a draft Insights article
 * for Kevin to read and publish. Facts from documentation/FLAGSHIPS.md.
 *
 * The project is inserted if missing; if a "hatua" row exists (made from the
 * dashboard), only its copy is updated and its pictures are added after any
 * already there. The article is only inserted, as a draft, never overwritten.
 */
return new class extends Migration
{
    private const SHOTS = '/assets/images/work/hatua';

    public function up(): void
    {
        $now = now();

        if (Schema::hasTable('projects')) {
            $shots = array_map(fn ($n) => sprintf('%s/%02d.webp', self::SHOTS, $n), range(1, 12));
            $row = DB::table('projects')->where('slug', 'hatua')->first(['id', 'gallery']);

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
                    'slug' => 'hatua',
                    'title' => 'Hatua',
                    'client_name' => null,
                    'image' => self::SHOTS.'/01.webp',
                    'bg_image' => self::SHOTS.'/01.webp',
                    'logo' => self::SHOTS.'/logo.png',
                    'gallery' => json_encode($shots),
                    'url' => 'https://hatua.okjtech.co.ke',
                    'is_active' => true,
                    'is_featured' => false,
                    'order' => $order,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        if (Schema::hasTable('insights') && ! DB::table('insights')->where('slug', self::ARTICLE['slug'])->exists()) {
            $author = DB::table('insights')->whereNotNull('user_id')->value('user_id') ?? DB::table('users')->value('id');
            if ($author) {
                DB::table('insights')->insert(self::ARTICLE + [
                    'image' => self::SHOTS.'/06.webp',
                    'user_id' => $author,
                    'is_published' => false,
                    'published_at' => null,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }
        }

        Cache::flush();
    }

    public function down(): void
    {
        // Content is not removed, except the article while it is still a draft.
        if (Schema::hasTable('insights')) {
            DB::table('insights')->where('slug', self::ARTICLE['slug'])->where('is_published', false)->delete();
        }
    }

    /** The write-up, in the fields the project page reads (see 2026_09_21_120000's mapping). */
    private static function copy(): array
    {
        return [
            'tagline' => 'Every step of a hackathon for teens, from sign-up to stage, in one place.',
            'category' => 'EdTech, Events, Child safeguarding',
            'technologies' => json_encode(['Laravel', 'React', 'Inertia.js', 'MySQL', 'OKJT kit', 'Tailwind CSS', 'Framer Motion', 'TanStack Query', 'WebAuthn passkeys', 'Two-factor authentication', 'Laravel Socialite (Google sign-in)', 'Paystack', 'SMS (Africa\'s Talking)', 'DomPDF', 'QR codes', 'Playwright', 'axe-core', 'PHPUnit', 'GitHub Actions', 'HestiaCP']),
            'focus_areas' => json_encode(['Registration and consent for minors', 'Teams, mentors and the challenge', 'Judging, pitches and the handover report']),
            'description' => 'Hatua ("step" in Kiswahili) runs a hackathon from the first sign-up to the last certificate: registration and consent, teams and mentors, the challenge, judging, pitches and the report for the people who asked the question. It was built for Lawyers Hub\'s GenAlpha Hackathon and is now open to any school, club or programme.',
            'problem' => '<p>A hackathon for teenagers asks a lot of a small team on one day. Every child needs consent before they join a team, every team needs a mentor and a fair start, judges need to score alike, and the room needs to know what happens next. The answers teams give also deserve to reach the people who set the question. Done on paper and spreadsheets, the work piles up at the door and the teens\' ideas get lost after the day. Putting every step in one place, with the safeguarding built in, gives organisers their day back and gives the teens\' work somewhere to go.</p>',
            'methodology' => '<p>One platform for each step of the day, with a screen for everyone in the room:</p><ul><li><strong>Sign-up and consent.</strong> Teens, mentors and judges register online or at a walk-in kiosk. Consent comes from a parent\'s link, a school representative with a list of students, or the adult themselves, and nobody joins a team without it. Every pass carries a code for check-in.</li><li><strong>Teams and the challenge.</strong> A one-tap draw that spreads schools out, groups kept together, or teams made by hand, each with a mentor. Teams work through the organisers\' own questions one at a time, with the mentor typing what the team decides, and turn their idea into clickable phone screens.</li><li><strong>Judging and the room.</strong> Judges score on their phones against weighted criteria, after a practice round so the panel scores alike. The shortlist pitches on stage and the whole room votes. One button moves every team screen to the next phase, and a live wall shows the room what is happening.</li><li><strong>After the day.</strong> Certificates for everyone, a report of every team\'s answers for the people who set the challenge, and personal details deleted on the date the organisers set.</li></ul><p>Team screens and the wall show codes, not names. What teens write is checked for names, numbers, links and unkind words, and a safeguarding lead can step in at any time. Organisers build each event from a template in an afternoon, in their own colours and wording, in English, Kiswahili or French.</p>',
            'outcome' => '<p>Hatua was first used at the GenAlpha Hackathon, Lawyers Hub\'s challenge for teens at the Toto Tech Fest, Africa Law Tech Festival: how should the law keep children safe online, and how can children help shape it? More than 60 students worked in teams with a mentor each, five shortlisted teams pitched their prototypes on the main stage, and every team\'s answers went to the people writing the rules. What slowed the door that day, registration and consent, became three ways to consent, school lists and kiosks.</p><p>Hatua is now live at hatua.okjtech.co.ke for schools and clubs running their own hackathon or innovation day, and for programmes that run them for many schools: county programmes, school networks, festivals and NGOs. A school can start free and run its first event; bigger plans add more events, its own branding and its own web address. The aim is simple: more young people in Africa get a fair, safe seat at the table where the problems they live with are solved.</p>',
        ];
    }

    private const ARTICLE = [
        'slug' => 'hatua-kwa-hatua-a-hackathon-step-by-step',
        'title' => 'Hatua kwa hatua: a hackathon, step by step',
        'category' => 'Education',
        'excerpt' => 'More than 60 teenagers spent a day telling lawmakers how to keep children safe online. The platform that ran their day is now open to any school that wants to ask its students a hard question.',
        'content' => <<<'HTML'
<p><em>Hatua kwa hatua</em> is Kiswahili for "step by step". It is how a good hackathon feels from the inside, and it is the name of the platform that ran one.</p>
<h2>A question worth asking teenagers</h2>
<p>At the Toto Tech Fest, part of the Africa Law Tech Festival, Lawyers Hub put a real question to teenagers: how should the law keep children safe online, and how can children help shape it? More than 60 students took part in the GenAlpha Hackathon. They worked in teams, each with a mentor, and five shortlisted teams pitched their prototypes on the main stage. Every team's answers went to the people writing the rules.</p>
<p>That last part matters most. Young people are asked for their ideas often, and told what happened to them rarely. A hackathon only earns its place when the work leaves the room.</p>
<h2>The work nobody sees</h2>
<p>Behind a day like that is a small team carrying a great deal. Every child needs a parent's consent before they join a team. Schools arrive with lists. Mentors need to know which team is theirs and what comes next. Judges need to score alike, and the room needs to know when to move on. On paper, all of it lands at the registration desk at eight in the morning.</p>
<p>Hatua puts each of those steps in one place. Consent comes before the door, through a parent's own link, a school representative or the adult themselves. Teams are drawn fairly in one tap. Mentors type what their team decides, one question at a time. Judges practise on a sample deck first, then score on their phones, and the whole room votes on the pitches.</p>
<h2>Safe by design, not by a form beside it</h2>
<p>Hatua was made for teenagers first. Team screens and the live wall show codes, not names. What teens write is checked for names, phone numbers, links and unkind words. A safeguarding lead can see what the organiser sees and step in. And when the event is over, personal details are deleted on the date the organisers chose.</p>
<h2>What the first day taught</h2>
<p>The day went well, and the door was the slowest part of it. So the next version changed there first: three ways to give consent, school lists in one step, and walk-in kiosks for those who come on the day.</p>
<h2>Your turn</h2>
<p>Hatua is now open to any school, club or programme at hatua.okjtech.co.ke. Start from a template, put in your own challenge, its tracks and your date, and publish when it is ready. A school can run its first event for free.</p>
<p>Every school has a question its students could help answer. Hatua takes care of the steps, so the day can be about their ideas.</p>
HTML,
    ];
};
