import { useParams } from 'react-router-dom';
import { FileText, Layers, ListChecks, Milestone } from 'lucide-react';
import { PillLink } from '@okjt/site';
import useQuickLook from '../components/Details';
import { Lines, TabSection } from '../components/Panels';
import StudioPage, { StudioLoading, WideScreen } from '../components/Studio';
import Html from '../components/Html';
import usePageMeta from '../components/usePageMeta';
import { live, useItem, useServices } from '../lib/content';
import { clip, listItems, sectionsOf, slugify } from '../lib/text';
import { HOW_IT_STARTS } from '../lib/faqs';
import NotFound from './NotFound';

const withoutLists = (html) => String(html ?? '').replace(/<ul[\s\S]*?<\/ul>/gi, '');

/** One service: what it is, how a project starts, and the services that go with it. */
export default function ServiceDetail() {
  const { slug } = useParams();
  const { data: service, isLoading, error } = useItem(`/services/${slug}`);
  const { data: all } = useServices();
  const { look, dialog } = useQuickLook();
  usePageMeta(service?.title, service?.description);
  if (error?.response?.status === 404) return <NotFound />;
  if (isLoading || !service) return <StudioLoading />;
  const related = live(all).filter((s) => s.id !== service.id && (service.pillar_id ? s.pillar_id === service.pillar_id : s.category === service.category));
  const parts = sectionsOf(service.content || '');
  // A short description shares its part with how a project starts, rather than sitting in a panel of its own.
  const short = parts.length === 1 && !listItems(parts[0].body).length;
  const start = <Lines items={HOW_IT_STARTS} numbered />;
  const discuss = <PillLink to="/contact">Discuss This Service</PillLink>;

  return (
    <StudioPage
      hero={{
        tint: service.image,
        eyebrow: service.category || 'Service',
        title: service.title,
        text: clip(service.description, 220),
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/services', label: 'Services' }, { label: service.title }],
        cta: { to: '/contact', label: 'Discuss This Service' },
        secondary: { to: '/services', label: 'Every Service' },
      }}
    >
      {service.image && <WideScreen src={service.image} />}
      <TabSection
        eyebrow="The service"
        title="What you get, and how it starts."
        items={[
          ...parts.map((part) => ({
            id: part.title ? slugify(part.title) : 'overview',
            name: part.title || (short ? 'What it is, and how it starts' : 'What it is'),
            icon: part.title ? ListChecks : FileText,
            body: (
              <>
                <Html html={withoutLists(part.body)} />
                {listItems(part.body).length > 0 && <Lines items={listItems(part.body).map((title) => ({ title }))} />}
                {short && start}
              </>
            ),
            actions: short ? discuss : null,
          })),
          !short && {
            id: 'how-it-starts',
            name: 'How a project starts',
            icon: Milestone,
            body: (
              <>
                <p className="leading-relaxed text-body">Design, engineering, launch and ongoing care are one piece of work, with one point of contact throughout.</p>
                {start}
              </>
            ),
            actions: discuss,
          },
          related.length > 0 && {
            id: 'related',
            name: 'Services that go with it',
            icon: Layers,
            body: <Lines items={related.map((s) => ({ title: s.title, text: clip(s.description, 120), to: `/services/${s.slug}`, onOpen: () => look('service', related, s, { eyebrow: 'Services', title: 'Services That Go With It' }) }))} />,
          },
        ].filter(Boolean)}
      />
      {dialog}
    </StudioPage>
  );
}
