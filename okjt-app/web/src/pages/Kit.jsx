import { Blocks, Boxes, CalendarClock, FileText, Fingerprint, HeartPulse, Images, LayoutDashboard, ListChecks, MessageSquareText, PanelsTopLeft, Rocket, Search, ShieldCheck, Smartphone, SquareStack, UsersRound } from 'lucide-react';
import { Container, Eyebrow, PillLink, SECTION_OFFSET } from '@okjt/site';
import { TITLE_XL } from '@okjt/site/studio';
import FlagshipLogos from '../components/FlagshipLogos';
import { Lines, TabSection } from '../components/Panels';
import Stack from '../components/Stack';
import StudioPage, { IndexSection } from '../components/Studio';
import { useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { KIT_PROJECTS, PACKAGES, SCREENS, SERVER, TECHNOLOGIES } from '../lib/kit';

const ICONS = {
  'public-pages': PanelsTopLeft, dashboard: LayoutDashboard, rows: ListChecks, dialogs: SquareStack, forms: FileText, search: Search,
  together: UsersRound, 'signing-in': Fingerprint, 'on-the-day': CalendarClock,
  money: Smartphone, messages: MessageSquareText, spaces: Boxes, content: Images, privacy: ShieldCheck, safe: HeartPulse, start: Rocket,
};

const tabOf = ({ id, name, note, title, image, alt, items }) => ({
  id,
  name,
  note,
  title,
  icon: ICONS[id] ?? Blocks,
  body: (
    <>
      {image && <img src={`/assets/images/${image}.webp`} alt={alt} width="1440" height="900" loading="lazy" className="h-auto w-full rounded-2xl border border-white/15" />}
      <Lines items={items} />
    </>
  ),
});

const FAQS = [
  { q: 'What is the OKJT kit?', a: 'The parts every platform needs, such as signing in, a dashboard, payments and messages, written and tested once by OKJTech and shared by all its projects.' },
  { q: 'Will my platform look like the others?', a: 'No. Colours, fonts, words, pictures and page layouts are your own. What is shared is how things work.' },
  { q: 'What do I gain from it?', a: 'The common parts are ready on the first day, so your time and budget go on what only your platform does. A fix or an improvement made for one project can reach the rest.' },
  { q: 'Is my data shared with the other projects?', a: 'No. Each platform has its own database. Only the code is shared.' },
];

/** /kit: what is in the OKJT kit, what it is made with, and who runs on it (Kevin, 29 December 2026). The words are in lib/kit.js. */
export default function Kit() {
  const { setting } = useSettings();
  return (
    <StudioPage
      hero={{
        media: setting('hero_contact_media') || DEFAULT_HERO,
        eyebrow: 'The OKJT Kit',
        title: 'Built once, <br />shared by all.',
        text: 'The site, the dashboard and the server every OKJTech platform starts with. Written and tested in one place, and used across the studio’s own products.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'The OKJT Kit' }],
        cta: { to: '#screens', label: 'See What’s Inside' },
        secondary: { to: '/contact', label: 'Start a Project' },
        stats: [
          { value: String(KIT_PROJECTS.length), label: 'products run on it' },
          { value: String(PACKAGES.length), label: 'packages' },
          { value: String([...SCREENS, ...SERVER].reduce((n, part) => n + part.items.length, 0)), label: 'functions shown here' },
        ],
      }}
      faqs={FAQS}
    >
      <section id="projects" className={`${SECTION_OFFSET} pt-20 sm:pt-28`}>
        <Container>
          <div className="mx-auto mb-12 max-w-4xl text-center">
            <Eyebrow>Who Runs on It</Eyebrow>
            <h2 className={`mt-4 ${TITLE_XL} text-ink`}>One kit, seven products.</h2>
            <p className="mx-auto mt-6 max-w-xl leading-relaxed text-body">This site runs on it too. Pick a logo for a quick look.</p>
          </div>
          <FlagshipLogos only={KIT_PROJECTS} label="Projects on the OKJT kit" about={{ eyebrow: 'On the OKJT Kit', title: 'Projects That Run on It' }} />
        </Container>
      </section>
      <TabSection id="screens" eyebrow="What People See" title="Every screen has its place." text="The pieces on the site and in the dashboard, pictured in the projects that use them, with example details." items={SCREENS.map(tabOf)} />
      <TabSection id="server" eyebrow="What Runs Behind It" title="The parts you don’t see." text="Built with the same care: checked, recorded, and off until a project needs them." items={SERVER.map(tabOf)} />
      <IndexSection id="technology" eyebrow="What It Is Made With" title="Tools that will still be here." text="Widely used, well looked after, and easy to find people for." left={<PillLink to="/integrations" variant="outline" arrow>The Integrations</PillLink>} rows={PACKAGES}>
        <Stack names={TECHNOLOGIES} />
      </IndexSection>
    </StudioPage>
  );
}
