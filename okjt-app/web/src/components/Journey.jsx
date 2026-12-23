import { Container, Eyebrow, PillLink } from '@okjt/site';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import Html from './Html';
import { Lines, Reading, TabSection, Ticks, Tip } from './Panels';
import { CardGridSkeleton } from './States';
import StudioPage, { IndexSection, StudioLoading, WideScreen, linesOf } from './Studio';
import { mediaUrl } from '../lib/media';

/** The hero's figures from [[value, label]]: short ones only, three at most, so they share a phone's row. */
const figures = (glance) => (glance ?? [])
  .filter(([value]) => typeof value === 'object' ? value : String(value ?? '').length > 0 && String(value).length <= 10)
  .slice(0, 3)
  .map(([value, label]) => ({ value, label }));

/** Links to the page's parts, or to other pages: [{ id | to, label }]. */
export function PillRow({ title, items, className = '' }) {
  return (
    <div className={className}>
      <Eyebrow>{title}</Eyebrow>
      <ul className="mt-4 flex flex-wrap gap-2">
        {items.map((item) => <li key={item.to || item.id}><PillLink to={item.to || `#${item.id}`} variant="outline" size="sm">{item.label}</PillLink></li>)}
      </ul>
    </div>
  );
}

/** One part of the page. `aside` (a form, a checklist) or `body` (rich text) leads the right side; the rest follows it. */
function Chapter({ chapter: c }) {
  return (
    <IndexSection
      id={c.id}
      eyebrow={c.when}
      title={c.title}
      text={c.intro}
      left={c.action && <PillLink to={c.action.to} variant="outline" arrow>{c.action.label}</PillLink>}
      rows={c.steps}
      numbered={c.numbered}
      after={(
        <>
          {c.details?.length > 0 && <div className="mt-10"><Ticks title={c.detailsLabel || 'Good to know'} items={c.details} /></div>}
          {c.showcase?.length > 0 && <PillRow className="mt-10" title="Standout projects" items={c.showcase} />}
          {c.tip && <div className="mt-10"><Tip>{c.tip}</Tip></div>}
        </>
      )}
    >
      {c.aside || (c.body ? <Html html={c.body} className="text-lg" /> : null)}
    </IndexSection>
  );
}

/** The same part as one side of a two-sided row. */
const tabOf = (c) => ({
  id: c.id,
  name: c.navLabel || c.title,
  note: c.note || c.when,
  icon: c.icon,
  image: c.image,
  meta: c.when,
  title: c.title,
  body: (
    <>
      {c.intro && <p className="leading-relaxed text-body">{c.intro}</p>}
      {c.aside}
      {c.body && <Html html={c.body} />}
      {c.steps?.length > 0 && <Lines items={c.steps} numbered={c.numbered} />}
      {c.details?.length > 0 && <Ticks title={c.detailsLabel || 'Good to know'} items={c.details} />}
      {c.showcase?.length > 0 && <PillRow title="Standout projects" items={c.showcase} />}
      {c.tip && <Tip>{c.tip}</Tip>}
    </>
  ),
  actions: c.action && <PillLink to={c.action.to} variant="outline" arrow>{c.action.label}</PillLink>,
});

/**
 * A page told in parts, in the studio look. For pages that are mostly the
 * same kind of thing said several times (steps, documents, tools).
 *   hero     StudioPage's, with `glance` [[value, label]] as its figures
 *   label    what the parts are called ("Contents")
 *   chapters [{ id, title, navLabel?, note?, icon?, image?, when?, intro?, action?, body?, aside?, steps?, numbered?, details?, showcase?, tip? }]
 *   tabs     { title, text? }: the parts on two sides, the list on the left and the chosen one on the right;
 *            for pages with a lot in sections (a single part stays as it is)
 *   screen   a picture at full width before the parts
 *   toolkit  { eyebrow, title, cards: [{ to, image?, tag, title, text }] }: huge cards when every one has a picture, else rows
 *   reading  a long text (a document, an article): all of it in one card, its headings beside it
 */
export default function JourneyPage({ hero, glance, label = 'On this page', chapters = [], screen, toolkit, tabs, reading = false, faqs, closing, children, loading }) {
  // A record's page has no title until it arrives.
  if (loading && !hero.title) return <StudioLoading />;
  const cards = toolkit?.cards ?? [];
  const pictured = cards.length > 0 && cards.every((c) => c.image);
  return (
    <StudioPage hero={{ ...hero, stats: figures(glance).length ? figures(glance) : undefined }} faqs={faqs} closing={closing}>
      {screen && <WideScreen src={screen} />}
      {loading
        ? <Container className="py-24"><CardGridSkeleton count={2} className="lg:grid-cols-2" /></Container>
        : reading ? chapters.length > 0 && <Reading label={label} parts={chapters} />
          : tabs && chapters.length > 1 ? <TabSection eyebrow={label} title={tabs.title} text={tabs.text} items={chapters.map(tabOf)} />
            : chapters.map((c) => <Chapter key={c.id} chapter={c} />)}
      {children}
      {pictured && (
        <TallPairs
          id="toolkit"
          intro={<><Eyebrow>{toolkit.eyebrow}</Eyebrow><h2 className={`mt-4 ${TITLE_XL} text-ink`}>{linesOf(toolkit.title)}</h2></>}
          titleClass={CARD_TITLE_SMALL}
          cards={cards.map((c) => ({ title: c.title, tag: c.tag, text: c.text, frame: { src: mediaUrl(c.image), alt: '' }, more: { label: toolkit.more || 'Read more', about: c.title, to: c.to } }))}
        />
      )}
      {!pictured && cards.length > 0 && <IndexSection id="toolkit" eyebrow={toolkit.eyebrow} title={linesOf(toolkit.title)} rows={cards} />}
    </StudioPage>
  );
}
