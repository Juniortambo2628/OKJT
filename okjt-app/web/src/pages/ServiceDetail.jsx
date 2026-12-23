import { useParams } from 'react-router-dom';
import StudioPage, { IndexSection, StudioLoading, WideScreen } from '../components/Studio';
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
  usePageMeta(service?.title, service?.description);
  if (error?.response?.status === 404) return <NotFound />;
  if (isLoading || !service) return <StudioLoading />;
  const related = live(all).filter((s) => s.id !== service.id && (service.pillar_id ? s.pillar_id === service.pillar_id : s.category === service.category));
  const parts = sectionsOf(service.content || '');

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
      {parts.map((part, i) => (
        <IndexSection key={part.title ?? 'overview'} id={part.title ? slugify(part.title) : 'overview'} eyebrow={i === 0 ? 'The service' : undefined} title={part.title || 'What it is'} rows={listItems(part.body).map((item) => ({ title: item }))}>
          <Html html={withoutLists(part.body)} className="text-lg" />
        </IndexSection>
      ))}
      <IndexSection
        id="how-it-starts"
        eyebrow="Next step"
        title="How a project starts"
        text="Design, engineering, launch and ongoing care are one piece of work, with one point of contact throughout."
        rows={HOW_IT_STARTS}
        numbered
      />
      {related.length > 0 && <IndexSection id="related" eyebrow="Related" title="Services that go with it" rows={related.slice(0, 5).map((s) => ({ title: s.title, text: clip(s.description, 140), to: `/services/${s.slug}` }))} />}
    </StudioPage>
  );
}
