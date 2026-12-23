import { useParams } from 'react-router-dom';
import { Container, SECTION_OFFSET } from '@okjt/site';
import JourneyPage from '../components/Journey';
import NewsletterSignup from '../components/NewsletterSignup';
import usePageMeta from '../components/usePageMeta';
import { formatDate, live, readingTime, useInsights, useItem, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { clip, sectionsOf, slugify } from '../lib/text';
import NotFound from './NotFound';

/** The account that posted an article is often the site's admin login; the byline names the writer instead. */
const byline = (name, writer) => (name && !/\badmin\b/i.test(name) ? name : writer);

/** An article, its sections as chapters. */
export default function InsightDetail() {
  const { slug } = useParams();
  const { setting } = useSettings();
  const { data: insight, isLoading, error } = useItem(`/insights/${slug}`);
  const { data: all } = useInsights();
  usePageMeta(insight?.title, insight?.excerpt || insight?.content);
  if (error?.response?.status === 404) return <NotFound />;
  const more = live(all).filter((i) => i.id !== insight?.id);
  const parts = sectionsOf(insight?.content || '');

  const chapters = insight ? parts.map((part) => ({
    id: part.title ? slugify(part.title) : 'introduction',
    title: part.title || undefined,
    body: part.body,
  })) : [];

  return (
    <JourneyPage
      loading={isLoading}
      hero={{
        // The cover only as a colour: covers are often screens or slides with words on them, which
        // fight the title. It is shown whole under the hero.
        tint: insight?.image,
        media: setting('hero_insights_media') || DEFAULT_HERO,
        eyebrow: insight ? [insight.category || 'Insight', formatDate(insight.published_at || insight.created_at), `${readingTime(insight.content)} min to read`, `by ${byline(insight.user?.name, setting('insights_author', 'OKJTechnologies'))}`].join(' · ') : 'Insight',
        title: insight?.title || '',
        text: clip(insight?.excerpt, 240),
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/insights', label: 'Insights' }, { label: insight?.title || '…' }],
      }}
      screen={insight?.image}
      reading
      label="In this article"
      chapters={chapters}
      toolkit={{
        eyebrow: 'Keep reading',
        title: 'More notes<br />from the work.',
        more: 'Read the article',
        cards: more.filter((i) => i.image).slice(0, 2).map((i) => ({ to: `/insights/${i.slug}`, image: i.image, tag: i.category, title: i.title, text: clip(i.excerpt || i.content, 140) })),
      }}
      faqs={false}
    >
      {insight && <section id="newsletter" className={`${SECTION_OFFSET} pb-8`}><Container><NewsletterSignup source="insight" title="Get the next one by email" /></Container></section>}
    </JourneyPage>
  );
}
