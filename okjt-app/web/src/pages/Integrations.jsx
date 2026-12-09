import { Eyebrow } from '@okjt/site';
import JourneyPage from '../components/Journey';
import { live, useProjects, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { finished, imageFor, STATUS } from '../lib/integrations';
import { address, clip } from '../lib/text';

/** OKJTech's own products where these run, as photo cards from the projects list. */
const CASES = [
  { slug: 'naoa', title: 'Naoa: paying each vendor directly', text: 'Couples pay every wedding vendor’s own paybill from one place.' },
  { slug: 'tena', title: 'Tena: subscriptions by M-Pesa', text: 'Property managers pay for their plan and extras from their phone.' },
];

/** /integrations: the payment, tax, messaging and sign-in rails OKJTech builds. */
export default function Integrations() {
  const { setting } = useSettings();
  const { data: projects } = useProjects();
  const all = live(projects);
  const cases = CASES.map((c) => ({ ...c, project: live(projects).find((p) => p.slug === c.slug) })).filter((c) => c.project);

  return (
    <JourneyPage
      hero={{
        media: setting('hero_integrations_media') || setting('hero_services_media') || DEFAULT_HERO,
        eyebrow: 'Integrations',
        title: 'The rails digital <br />services run on.',
        text: 'Payments people already use, tax compliance built in from the start, and messages that reach phones. The same pieces run in every platform the studio builds, tested once and shared.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Integrations' }],
        cta: { to: '/contact', label: 'Integrate With Us' },
        secondary: { to: '/tools/estimate', label: 'Estimate the Cost' },
      }}
      glance={[
        [String(finished.length), 'integrations built'],
        [String(finished.filter((i) => i.status === 'kit').length), 'in the OKJT kit'],
        [String(new Set(finished.flatMap((i) => i.technologies)).size), 'technologies'],
        ['0', 'payments passing through us'],
      ]}
      label="The integrations"
      chapters={[
        // One chapter per finished integration, like the flagship products: a photo of a product
        // it runs in where there is one, otherwise its facts; the story in steps; its stack.
        ...finished.map((i) => {
          const image = imageFor(i, all);
          return {
            id: i.slug,
            navLabel: i.title.split(/ (and|through) /)[0],
            when: `${i.category} · ${STATUS[i.status]}`,
            title: i.title,
            intro: i.tagline,
            media: image ? { src: image, url: address(`/integrations/${i.slug}`) } : undefined,
            aside: image ? undefined : (
              <div className="glass rounded-[2rem] p-6 sm:p-8">
                <Eyebrow>{i.category}</Eyebrow>
                <div className="mt-4 font-display text-5xl font-extralight leading-tight tracking-tight text-ink sm:text-6xl">{i.figure}</div>
                <p className="mt-3 text-soft">{i.figureLabel}</p>
              </div>
            ),
            steps: [
              { title: 'The opportunity', text: clip(i.opportunity, 180) },
              { title: 'What was built', text: i.steps.map((s) => s.title).join(' · ') },
              { title: 'Where it runs', text: i.runsIn.join(' · ') },
              { title: 'Read about it', to: `/integrations/${i.slug}` },
            ],
            stack: i.technologies,
            tip: image ? `${i.figure}: ${i.figureLabel}.` : undefined,
            tipLabel: 'In one line',
          };
        }),
        {
          id: 'how',
          navLabel: 'How we build them',
          when: 'Every integration',
          title: 'How we build them',
          intro: 'The same rules for every connection to money, tax or messages, so each one behaves the same way and can be checked.',
          steps: [
            { title: 'Behind one interface, with a test double', text: 'Every provider sits behind one interface, with a stand-in for tests, so the whole flow is tested without touching real money.' },
            { title: 'Callbacks verified, and applied once', text: 'A provider’s answer is checked before it counts, and a repeated answer changes nothing.' },
            { title: 'Reconciled when an answer is lost', text: 'Payments whose answer never arrived are looked up on a schedule instead of left hanging.' },
            { title: 'Keys stored encrypted', text: 'Each business enters its own keys in its dashboard; they are encrypted and never shown again.' },
            { title: 'Every change recorded', text: 'Who changed what, and when, with earlier versions kept.' },
          ],
        },
      ]}
      toolkit={cases.length ? {
        eyebrow: 'In use',
        navLabel: 'In use',
        title: 'Where they run',
        text: 'OKJTech’s own products, built on the same pieces.',
        cards: cases.map((c) => ({ to: `/projects/${c.slug}`, image: c.project.bg_image || c.project.image, tags: ['Payments'], title: c.title, text: c.text })),
      } : undefined}
      faqs={[
        { q: 'Does the money pass through OKJTech?', a: 'No. Payments go straight to the business’s own paybill, till or payment account. We build the connection; we never hold the money.' },
        { q: 'Whose API keys are used?', a: 'The business’s own. They are entered in its dashboard, stored encrypted, and can be changed there at any time.' },
        { q: 'Can you connect a service that is not listed?', a: 'Yes. Each new connection is built the same way, behind one interface with tests, and priced in the project’s proposal.' },
      ]}
    />
  );
}
