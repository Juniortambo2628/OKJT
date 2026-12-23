import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';
import { Container, Eyebrow, SECTION_OFFSET } from '@okjt/site';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import { CardGridSkeleton } from '../components/States';
import { Lines, TabSection } from '../components/Panels';
import StudioPage from '../components/Studio';
import NewsletterSignup from '../components/NewsletterSignup';
import { formatDate, live, readingTime, useInsights, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { mediaUrl } from '../lib/media';
import { slugify } from '../lib/text';

/** The articles, the newest large, then all of them by topic. */
export default function Insights() {
  const { setting } = useSettings();
  const { data, isLoading } = useInsights();
  const [params, setParams] = useSearchParams();
  // Back from the one-click unsubscribe link in an email.
  useEffect(() => {
    if (params.get('unsubscribed') !== '1') return;
    toast.success('You’re unsubscribed. No more newsletters will be sent to that address.', { id: 'unsubscribed', duration: 6000 });
    setParams((p) => { p.delete('unsubscribed'); return p; }, { replace: true });
  }, [params, setParams]);
  const list = live(data);
  // The topics with the most to read first; those with a single article share one part.
  const topics = useMemo(() => {
    const map = new Map();
    for (const i of list) {
      const title = i.category || 'Notes';
      if (!map.has(title)) map.set(title, []);
      map.get(title).push(i);
    }
    const all = [...map.entries()].sort(([, a], [, b]) => b.length - a.length);
    const single = all.filter(([, items]) => items.length === 1);
    if (single.length < 2 || single.length === all.length) return all;
    return [...all.filter(([, items]) => items.length > 1), ['Other topics', single.flatMap(([, items]) => items)]];
  }, [list]);
  const topicCount = new Set(list.map((i) => i.category || 'Notes')).size;
  const minutes = list.reduce((sum, i) => sum + readingTime(i.content), 0);

  const when = (i) => `${formatDate(i.published_at || i.created_at)} · ${readingTime(i.content)} min read`;
  const newest = list.filter((i) => i.image).slice(0, 4);

  return (
    <StudioPage
      hero={{
        media: setting('hero_insights_media') || DEFAULT_HERO,
        eyebrow: 'Insights',
        title: setting('insights_title', 'Notes from the work'),
        text: setting('insights_subtitle', 'Practical lessons from real projects in health, law, construction, events and commerce, written for the people who commission and run web platforms.'),
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Insights' }],
        cta: list[0] ? { to: `/insights/${list[0].slug}`, label: 'Read the Latest' } : undefined,
        secondary: { to: '/projects', label: 'See the Work' },
        stats: list.length ? [
          { value: list.length, label: list.length === 1 ? 'article' : 'articles' },
          { value: topicCount, label: topicCount === 1 ? 'topic' : 'topics' },
          { value: minutes, label: 'minutes of reading' },
        ] : undefined,
      }}
    >
      {isLoading && <Container className="py-24"><CardGridSkeleton count={2} className="lg:grid-cols-2" /></Container>}
      {newest.length > 0 && (
        <TallPairs
          intro={<><Eyebrow>Latest</Eyebrow><h2 className={`mt-4 ${TITLE_XL} text-ink`}>The newest<br />notes.</h2></>}
          titleClass={CARD_TITLE_SMALL}
          cards={newest.map((i) => ({ title: i.title, tag: i.category, text: when(i), frame: { src: mediaUrl(i.image), alt: '' }, more: { label: 'Read the article', about: i.title, to: `/insights/${i.slug}` } }))}
        />
      )}
      <TabSection
        id="topics"
        eyebrow="Every article, by topic"
        title="Read about what you’re building."
        items={topics.map(([title, items]) => ({
          id: slugify(title),
          name: title,
          note: `${items.length} ${items.length === 1 ? 'article' : 'articles'}`,
          icon: BookOpen,
          image: items.find((i) => i.image)?.image,
          meta: `${items.length} ${items.length === 1 ? 'article' : 'articles'}`,
          body: <Lines items={items.map((i) => ({ title: i.title, text: title === 'Other topics' ? `${i.category || 'Notes'} · ${when(i)}` : when(i), to: `/insights/${i.slug}` }))} />,
        }))}
      />
      <section id="newsletter" className={`${SECTION_OFFSET} py-16`}><Container><NewsletterSignup source="insights" /></Container></section>
    </StudioPage>
  );
}
