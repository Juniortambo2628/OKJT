import { useMemo } from 'react';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import { Container, Eyebrow, PillLink } from '@okjt/site';
import { Compass, MonitorSmartphone, PenTool } from 'lucide-react';
import useQuickLook from '../components/Details';
import { Lines, TabSection } from '../components/Panels';
import StudioPage, { IndexSection } from '../components/Studio';
import { CardGridSkeleton } from '../components/States';
import { categorySlug } from '../site.config';
import { live, useProjects, useServices, useSettings } from '../lib/content';
import { HOW_IT_STARTS } from '../lib/faqs';
import { mediaUrl } from '../lib/media';
import { leadWork, picturesOf } from '../lib/studio';
import { clip } from '../lib/text';

/** What each area is for, in a line; an area added in the dashboard shows without one. */
const AREAS = {
  'web-development': 'The platform itself: what your clients see, what your staff work in, and everything that joins the two.',
  'ui-ux-design': 'Decided on screen before it is built, so the people who will use it every day have already tried it.',
  'digital-strategy': 'The plan underneath: how it holds up as you grow, and how people find it.',
};

const ICONS = { 'web-development': MonitorSmartphone, 'ui-ux-design': PenTool, 'digital-strategy': Compass };

/** Every service, by area, with the work that came of them. */
export default function Services() {
  const { setting } = useSettings();
  const { data, isLoading } = useServices();
  const { data: projects } = useProjects();
  const { look, dialog } = useQuickLook();
  const services = live(data);
  const groups = useMemo(() => {
    const map = new Map();
    for (const s of services) {
      const id = categorySlug(s.category);
      if (!map.has(id)) map.set(id, { id, title: s.category || 'Services', items: [] });
      map.get(id).items.push(s);
    }
    return [...map.values()];
  }, [services]);
  const work = leadWork(live(projects).filter((p) => p.type !== 'flagship'));
  const price = setting('starting_price');

  return (
    <StudioPage
      hero={{
        media: setting('hero_services_media'),
        eyebrow: 'Services',
        title: setting('services_title', 'From first brief\nto daily support.'),
        text: setting('services_subtitle', 'Each service covers a part of the same journey: shaping the idea, designing the experience, building the platform and keeping it running.'),
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Services' }],
        cta: { to: '/contact', label: 'Discuss a Project' },
        secondary: { to: '/projects', label: 'See the Work' },
        stats: services.length ? [
          { value: services.length, label: `services in ${groups.length} areas` },
          { value: 1, label: 'team from brief to launch' },
          ...(price ? [{ value: price, label: 'is where projects start' }] : []),
        ] : undefined,
      }}
    >
      {isLoading && <Container className="py-24"><CardGridSkeleton count={4} className="sm:grid-cols-2" /></Container>}
      <TabSection
        id="areas"
        eyebrow="What we do"
        title="One team for all of it."
        text="Pick an area, then a service for what it covers."
        items={groups.map((g) => ({
          id: g.id,
          name: g.title,
          note: `${g.items.length} ${g.items.length === 1 ? 'service' : 'services'}`,
          icon: ICONS[g.id],
          image: g.items[0]?.image,
          meta: `${g.items.length} ${g.items.length === 1 ? 'service' : 'services'}`,
          body: (
            <>
              {AREAS[g.id] && <p className="leading-relaxed text-body">{AREAS[g.id]}</p>}
              <Lines items={g.items.map((s) => ({ title: s.title, text: clip(s.description, 110), to: `/services/${s.slug}`, onOpen: () => look('service', g.items, s, { eyebrow: 'Services', title: g.title }) }))} />
            </>
          ),
          actions: <PillLink to="/contact">Discuss a Project</PillLink>,
        }))}
      />
      {work.length > 0 && (
        <TallPairs
          id="at-work"
          intro={<><Eyebrow>At work</Eyebrow><h2 className={`mt-4 ${TITLE_XL} text-ink`}>What it looks<br />like, delivered.</h2></>}
          titleClass={CARD_TITLE_SMALL}
          cards={work.map((p) => ({
            title: p.title,
            tag: p.client_name,
            text: p.tagline,
            frame: { src: mediaUrl(picturesOf(p)[0]), alt: `${p.title} on screen` },
            more: { label: 'A quick look', about: p.title, onClick: () => look('project', work, p, { eyebrow: 'At work', title: 'What It Looks Like, Delivered' }) },
          }))}
        />
      )}
      <IndexSection id="how-it-starts" eyebrow="Next step" title="How a project starts" text="Every project follows the same short path from brief to proposal." rows={HOW_IT_STARTS} numbered />
      {dialog}
    </StudioPage>
  );
}
