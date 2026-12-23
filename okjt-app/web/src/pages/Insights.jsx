import { useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Container, Eyebrow, SECTION_OFFSET } from '@okjt/site';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import { PillRow } from '../components/Journey';
import { CardGridSkeleton } from '../components/States';
import StudioPage, { IndexSection } from '../components/Studio';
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
  const topics = useMemo(() => {
    const map = new Map();
    for (const i of list) {
      const title = i.category || 'Notes';
      if (!map.has(title)) map.set(title, []);
      map.get(title).push(i);
    }
    return [...map.entries()];
  }, [list]);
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
          { value: topics.length, label: topics.length === 1 ? 'topic' : 'topics' },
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
      {topics.length > 1 && <Container className="pb-8 pt-10"><PillRow title="Every article, by topic" items={topics.map(([title]) => ({ id: slugify(title), label: title }))} /></Container>}
      {topics.map(([title, items]) => (
        <IndexSection
          key={title}
          id={slugify(title)}
          tight
          eyebrow={`${items.length} ${items.length === 1 ? 'article' : 'articles'}`}
          title={title}
          rows={items.map((i) => ({ title: i.title, text: when(i), to: `/insights/${i.slug}` }))}
        />
      ))}
      <section id="newsletter" className={`${SECTION_OFFSET} py-16`}><Container><NewsletterSignup source="insights" /></Container></section>
    </StudioPage>
  );
}
