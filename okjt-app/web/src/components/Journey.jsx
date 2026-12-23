import { CheckCircle2, Lightbulb } from 'lucide-react';
import { Container, Eyebrow, PillLink } from '@okjt/site';
import { CARD_TITLE_SMALL, TITLE_XL, TallPairs } from '@okjt/site/studio';
import { labelCase } from '@okjt/ui';
import Html from './Html';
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

function Ticks({ title, items }) {
  return (
    <div className="mt-10">
      <Eyebrow>{title}</Eyebrow>
      <ul className="mt-4 space-y-3 text-body">
        {items.map((item) => <li key={item} className="flex gap-3"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{item}</li>)}
      </ul>
    </div>
  );
}

function Tip({ title, children }) {
  return (
    <div className="okjt-frost mt-10 flex gap-4 rounded-2xl p-5">
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <div>
        <p className="text-sm text-accent">{labelCase(title)}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/90">{children}</p>
      </div>
    </div>
  );
}

/** One part of the page. `aside` (a form, a checklist) or `body` (rich text) leads the right side; the rest follows it. */
function Chapter({ chapter: c, tight }) {
  return (
    <IndexSection
      id={c.id}
      eyebrow={c.when}
      title={c.title}
      text={c.intro}
      left={c.action && <PillLink to={c.action.to} variant="outline" arrow>{c.action.label}</PillLink>}
      rows={c.steps}
      numbered={c.numbered}
      tight={tight}
      after={(
        <>
          {c.details?.length > 0 && <Ticks title={c.detailsLabel || 'Good to know'} items={c.details} />}
          {c.showcase?.length > 0 && <PillRow className="mt-10" title="Standout projects" items={c.showcase} />}
          {c.tip && <Tip title="Good to know">{c.tip}</Tip>}
        </>
      )}
    >
      {c.aside || (c.body ? <Html html={c.body} className="text-lg" /> : null)}
    </IndexSection>
  );
}

/**
 * A page told in parts, in the studio look. For pages that are mostly the
 * same kind of thing said several times (steps, documents, tools).
 *   hero     StudioPage's, with `glance` [[value, label]] as its figures
 *   label    what the parts are called; four or more get a row of links ("Contents")
 *   chapters [{ id, title, navLabel?, when?, intro?, action?, body?, aside?, steps?, numbered?, details?, showcase?, tip? }]
 *   screen   a picture at full width before the parts
 *   toolkit  { eyebrow, title, cards: [{ to, image?, tag, title, text }] }: huge cards when every one has a picture, else rows
 *   tight    closer together with smaller titles, for reading (documents, articles)
 */
export default function JourneyPage({ hero, glance, label = 'On this page', chapters = [], navExtra = [], screen, toolkit, tight = false, contents = true, faqs, closing, children, loading }) {
  // A record's page has no title until it arrives.
  if (loading && !hero.title) return <StudioLoading />;
  const parts = [...chapters.map((c) => ({ id: c.id, label: c.navLabel || c.title })), ...navExtra];
  const cards = toolkit?.cards ?? [];
  const pictured = cards.length > 0 && cards.every((c) => c.image);
  return (
    <StudioPage hero={{ ...hero, stats: figures(glance).length ? figures(glance) : undefined }} faqs={faqs} closing={closing}>
      {screen && <WideScreen src={screen} />}
      {contents && parts.length > 3 && <Container className="pt-16 sm:pt-20"><PillRow title={label} items={parts} /></Container>}
      {loading
        ? <Container className="py-24"><CardGridSkeleton count={2} className="lg:grid-cols-2" /></Container>
        : chapters.map((c) => <Chapter key={c.id} chapter={c} tight={tight} />)}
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
