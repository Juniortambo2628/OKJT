import { Container, Eyebrow } from '@okjt/site';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import useQuickLook from '../components/Details';
import { Lines, TabSection } from '../components/Panels';
import StudioPage, { Products } from '../components/Studio';
import { CardGridSkeleton } from '../components/States';
import { labelCase } from '@okjt/ui';
import { Briefcase, CalendarHeart, Car, HandHeart, HardHat, HeartPulse, Landmark, Scale, Shapes, ShoppingBag } from 'lucide-react';
import { live, useProjects, useSettings } from '../lib/content';
import { mediaUrl } from '../lib/media';
import { bySector } from '../lib/sectors';
import { inStudioOrder, leadWork, picturesOf } from '../lib/studio';
import { clip, firstSentence } from '../lib/text';

const card = (p, open) => ({
  title: p.title,
  text: p.tagline || clip(p.description, 140),
  frame: picturesOf(p).length ? { src: mediaUrl(picturesOf(p)[0]), alt: `${p.title} on screen` } : undefined,
  more: { label: 'A quick look', about: p.title, onClick: open },
});
const SECTOR_ICONS = { health: HeartPulse, legal: Scale, construction: HardHat, events: CalendarHeart, commerce: ShoppingBag, finance: Landmark, nonprofit: HandHeart, automotive: Car, services: Briefcase, other: Shapes };
const count = (n) => `${n} ${n === 1 ? 'project' : 'projects'}`;

/** The client work: four projects large, every project by sector, then the products. */
function ClientWork({ clients, sectors }) {
  const { look, dialog } = useQuickLook();
  const lead = leadWork(clients);
  return (
    <>
      <TallPairs
        intro={<><Eyebrow>Client work</Eyebrow><h2 className={`mt-4 ${TITLE_XL} text-ink`}>In use, not<br />on a shelf.</h2></>}
        titleClass={CARD_TITLE_SMALL}
        cards={lead.map((p) => ({ ...card(p, () => look('project', lead, p, { eyebrow: 'Client work', title: 'In Use, Not on a Shelf' })), tag: p.client_name, note: p.significant_figure, noteLabel: p.significant_figure ? 'Impact' : undefined }))}
      />
      <TabSection
        id="sectors"
        eyebrow="Every project, by sector"
        title="Find work like yours."
        items={sectors.map((g) => ({
          id: `sector-${g.id}`,
          name: labelCase(g.label),
          note: count(g.projects.length),
          icon: SECTOR_ICONS[g.id],
          image: picturesOf(g.projects.find((p) => picturesOf(p).length))[0],
          meta: count(g.projects.length),
          title: g.label,
          body: (
            <>
              <p className="leading-relaxed text-body">{g.line}</p>
              <Lines items={g.projects.map((p) => ({ title: p.title, text: p.tagline || clip(p.description, 120), to: `/projects/${p.slug}`, onOpen: () => look('project', g.projects, p, { eyebrow: 'Work by sector', title: labelCase(g.label) }) }))} />
            </>
          ),
        }))}
      />
      <Products />
      {dialog}
    </>
  );
}

/** The products, each as a large card with why it exists. */
function OwnProducts({ products }) {
  const { look, dialog } = useQuickLook();
  return (
    <>
    <TallPairs
      intro={<><Eyebrow>Our own products</Eyebrow><h2 className={`mt-4 ${TITLE_XL} text-ink`}>Built because<br />we saw the need.</h2></>}
      titleClass={CARD_TITLE_SMALL}
      cards={products.map((p) => ({ ...card(p, () => look('project', products, p, { eyebrow: 'Our own products', title: 'Products We Build and Run' })), tag: p.category?.split(/[,/]/)[0]?.trim(), note: p.problem ? clip(firstSentence(p.problem), 170) : undefined, noteLabel: 'Why' }))}
    />
    {dialog}
    </>
  );
}

/** The work. `flagship`: the studio's own products only. */
export default function Projects({ flagship = false }) {
  const { setting } = useSettings();
  const { data, isLoading } = useProjects();
  const all = live(data);
  const products = inStudioOrder(all.filter((p) => p.type === 'flagship'));
  const clients = all.filter((p) => p.type !== 'flagship');
  const sectors = bySector(clients);
  // The studio's own entry isn't an organisation it served.
  const organisations = new Set(clients.map((p) => p.client_name || p.title).filter((n) => !/^okjtech/i.test(n))).size;

  return (
    <StudioPage
      hero={flagship ? {
        media: setting('hero_projects_media'),
        eyebrow: 'Flagship Products',
        title: 'Products built\nfrom the ground up.',
        text: 'Flagship products developed by OKJTechnologies, each designed around a whole ecosystem of users and partners.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/projects', label: 'Work' }, { label: 'Flagship' }],
        cta: { to: '/contact', label: 'Start a Project' },
        secondary: { to: '/projects', label: 'Client Work' },
        stats: products.length ? [{ value: products.length, label: 'products of our own' }, { value: 1, label: 'team behind them' }] : undefined,
      } : {
        media: setting('hero_projects_media'),
        eyebrow: 'The Work',
        title: 'Real platforms,\nbuilt end to end.',
        text: 'Platforms for health, law, construction, events, commerce and nonprofits. Each case study shows the opportunity it responds to and what was built.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Work' }],
        cta: { to: '/contact', label: 'Start a Project' },
        secondary: { to: '/projects/flagship', label: 'Flagship Products' },
        stats: all.length ? [
          { value: all.length, label: 'projects written up here' },
          { value: organisations, label: 'organisations served' },
          { value: products.length, label: 'products of our own' },
        ] : undefined,
      }}
    >
      {isLoading && <Container className="py-24"><CardGridSkeleton count={4} className="sm:grid-cols-2" /></Container>}
      {!isLoading && (flagship ? <OwnProducts products={products} /> : <ClientWork clients={clients} sectors={sectors} />)}
    </StudioPage>
  );
}
