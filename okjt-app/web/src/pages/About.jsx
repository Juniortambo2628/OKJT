import { Building2, Milestone, ShieldCheck } from 'lucide-react';
import { Container, PillLink } from '@okjt/site';
import { LEAD, RADIUS, Reveal, StackCards, TITLE_APP } from '@okjt/site/studio';
import { Lines, TabSection } from '../components/Panels';
import StudioPage, { Statement } from '../components/Studio';
import MediaFill from '../components/MediaFill';
import { live, useProjects, useSettings, useStats, useTeam, useTestimonials } from '../lib/content';
import { bySector } from '../lib/sectors';
import { BUILDS, statsOf } from '../lib/studio';
import { clip } from '../lib/text';

const STEPS = [
  { title: 'Share what you need', text: 'A short brief or a call is enough to start.' },
  { title: 'Get a clear proposal', text: 'Scope, timeline and cost in writing, usually within two business days.' },
  { title: 'See it take shape', text: 'Review working screens as they are built, not only at the end.' },
  { title: 'Launch, then keep improving', text: 'Your platform goes live, your staff learn to use it, and support carries on.' },
];
const WHY = [
  { title: 'Design and engineering in one place', text: 'No hand-offs between agencies, so nothing is lost between the look and the build.' },
  { title: 'Made for how people here use the web', text: 'Quick on mobile data, easy on a phone, with local payments ready.' },
  { title: 'Still here after launch', text: 'Hosting, updates and fixes taken care of, so the platform keeps working as you grow.' },
];

/**
 * About OKJTech, told for a client deciding whether to get in touch: what
 * gets built, who it's for, how working together goes, and who they'll work
 * with. Plain words, no method jargon.
 */
export default function About() {
  const { setting } = useSettings();
  const { data: projects } = useProjects();
  const { data: stats } = useStats();
  const { data: team } = useTeam();
  const { data: testimonials } = useTestimonials();
  const sectors = bySector(live(projects).filter((p) => p.type !== 'flagship'));
  const quote = live(testimonials).find((t) => t.is_featured) || live(testimonials)[0];
  // Client names for a sector, leaving out unnamed ones ("Private Client") and the studio itself.
  const names = (g) => [...new Set(g.projects.map((p) => p.client_name).filter((n) => n && !/private|okjtechnologies/i.test(n)))].slice(0, 3).join(' · ');

  return (
    <StudioPage
      hero={{
        media: setting('hero_about_media'),
        eyebrow: 'About OKJTech',
        title: 'The studio behind\nthe systems.',
        text: 'OKJTechnologies is a Nairobi studio that designs, builds and looks after the platforms organisations work on every day, so you can get on with your work.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'About' }],
        cta: { to: '/contact', label: 'Start a Project' },
        secondary: { to: '/projects', label: 'See the Work' },
        stats: statsOf(live(stats)),
      }}
    >
      <StackCards id="what" eyebrow="What gets built" title={<>What people<br />log in to.</>} cards={BUILDS} />

      <Statement eyebrow="Working together" action={<PillLink to="/how-we-work" variant="outline" arrow>How We Work</PillLink>} text="Simple from the first message to launch day, with one point of contact throughout.">
        The person you brief is the person you call on launch day.
      </Statement>

      <TabSection
        eyebrow="Good to know first"
        title="Who it’s for, and how it goes."
        items={[
          sectors.length > 0 && {
            id: 'who',
            name: 'Who it’s for',
            note: 'Clinics to nonprofits',
            icon: Building2,
            title: 'Organisations that need it to work, every day',
            body: (
              <>
                <p className="leading-relaxed text-body">Clinics, law firms, builders, event companies, shops and nonprofits already run on platforms built here.</p>
                <Lines items={sectors.slice(0, 7).map((g) => ({ title: g.label, text: names(g) || g.line, to: `/projects#sector-${g.id}` }))} />
              </>
            ),
          },
          { id: 'how', name: 'How working together goes', note: 'Four steps', icon: Milestone, body: <Lines items={STEPS} numbered />, actions: <PillLink to="/how-we-work" variant="outline" arrow>How We Work</PillLink> },
          { id: 'why', name: 'Why OKJTech', note: 'What you can count on', icon: ShieldCheck, title: 'Built well, explained plainly, looked after', body: <Lines items={WHY} /> },
        ].filter(Boolean)}
      />

      {quote && (
        <Container className="py-24">
          <Reveal as="figure" className="mx-auto max-w-5xl text-center">
            <blockquote className={`${LEAD} text-ink`}>“{clip(quote.quote, 260)}”</blockquote>
            <figcaption className="mt-6 text-sm text-soft">{[quote.name, quote.company].filter(Boolean).join(', ')}</figcaption>
          </Reveal>
        </Container>
      )}

      {live(team).length > 0 && (
        <section id="people" className="py-16 sm:py-24">
          <Container className="space-y-16">
            {live(team).map((person) => (
              <Reveal key={person.name} className="grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-14">
                {person.image && <div className={`relative aspect-square overflow-hidden lg:col-span-5 ${RADIUS}`}><MediaFill src={person.image} /></div>}
                <div className="lg:col-span-7">
                  <p className="text-sm text-accent">Who You’ll Work With</p>
                  <h2 className={`mt-3 ${TITLE_APP} text-ink`}>{person.name}</h2>
                  <p className="mt-3 text-lg text-body">{person.role}</p>
                </div>
              </Reveal>
            ))}
          </Container>
        </section>
      )}
    </StudioPage>
  );
}
