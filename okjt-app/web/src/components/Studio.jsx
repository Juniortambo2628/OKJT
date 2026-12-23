import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { Container, Eyebrow, FaqSection, PillLink, SECTION_OFFSET, SiteLayout } from '@okjt/site';
import { CARD_TITLE_SMALL, CardDeck, CursorLight, ExpandCard, GUTTER, LEAD, RADIUS, Reveal, StudioHero, TITLE_APP, TITLE_XL } from '@okjt/site/studio';
import useQuickLook from './Details';
import MediaFill from './MediaFill';
import { CardGridSkeleton, PageLoading } from './States';
import { live, useProjects, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { FAQS } from '../lib/faqs';
import { mediaUrl } from '../lib/media';
import { inStudioOrder, picturesOf } from '../lib/studio';

/** A row's title, and a part's title on a page made for reading. */
const TITLE_ROW = '!font-display text-2xl !font-light leading-tight tracking-tight !text-ink sm:text-3xl';

/** What every studio page starts with: the photo behind it, the light by the pointer, and the mark that turns the top bar dark (index.css). */
export function StudioMark() {
  return <><div className="okjt-studio" hidden /><div className="okjt-backdrop" aria-hidden="true" /><CursorLight /></>;
}

/** "Title<br />more" from the CMS and the pages: line breaks, no markup. */
export const linesOf = (text) => String(text ?? '').split(/<br\s*\/?>|\n/i).map((line, i, all) => (
  <span key={i}>{line.trim()}{i < all.length - 1 && <br />}</span>
));

/** "First line\nsecond line" (or <br />): the last line in gold. */
const twoLines = (text) => {
  const all = String(text ?? '').split(/<br\s*\/?>|\n/i).map((line) => line.trim()).filter(Boolean);
  return all.length > 1 ? { title: all.slice(0, -1).join(' '), accent: all.at(-1) } : { title: all[0] ?? '' };
};

function Breadcrumbs({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-1 text-xs text-white/70">
      {items.map((crumb, i) => (
        <span key={crumb.label} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3" aria-hidden="true" />}
          {crumb.to ? <Link to={crumb.to} className="hover:text-accent">{crumb.label}</Link> : <span aria-current="page" className="text-white">{crumb.label}</span>}
        </span>
      ))}
    </nav>
  );
}

/**
 * A page in the studio look (@okjt/site/studio): the full-screen hero, the
 * page's own sections, then the questions and the closing card.
 *   hero    { media | tint, eyebrow, title, text, breadcrumbs, cta, secondary, actions, stats }
 *           `tint`: a screenshot, blurred, so the page opens in that work's own colours
 *   faqs    [{ q, a }] (default: the studio's questions); false for none
 *   closing the closing card's own words { eyebrow, title, text, to }; false for none
 */
export default function StudioPage({ hero, faqs = FAQS, closing, children }) {
  const { title, accent } = twoLines(hero.title);
  const long = Math.max(title.length, accent?.length ?? 0) > 22;
  return (
    <SiteLayout overlay cta={false}>
      <StudioMark />
      <StudioHero
        media={hero.tint
          ? <div className="absolute inset-0 bg-black"><MediaFill src={hero.tint} eager className="scale-110 opacity-45 blur-xl saturate-150" /></div>
          : <MediaFill src={hero.media || DEFAULT_HERO} eager />}
        flash={false}
        above={hero.breadcrumbs && <Breadcrumbs items={hero.breadcrumbs} />}
        eyebrow={hero.eyebrow}
        title={title}
        accent={accent}
        titleClass={`${long ? TITLE_APP : TITLE_XL} [overflow-wrap:anywhere]`}
        lead={hero.text}
        stats={hero.stats}
        actions={(hero.cta || hero.secondary || hero.actions) && (
          <>
            {hero.cta && <PillLink to={hero.cta.to} variant="dark" size="lg">{hero.cta.label}</PillLink>}
            {hero.secondary && <PillLink to={hero.secondary.to} variant="glass" size="lg" arrow>{hero.secondary.label}</PillLink>}
            {hero.actions}
          </>
        )}
      />
      {children}
      {faqs && faqs.length > 0 && <FaqSection items={faqs} />}
      {closing !== false && <ClosingCard {...closing} />}
    </SiteLayout>
  );
}

/** While a page's own record loads: the site's frame, so the top bar doesn't blink. */
export function StudioLoading() {
  return <SiteLayout overlay cta={false}><StudioMark /><PageLoading /></SiteLayout>;
}

/** One large statement between sections. */
export function Statement({ eyebrow, children, text, action }) {
  return (
    <Container className="py-24 sm:py-32">
      <Reveal className="mx-auto max-w-5xl text-center">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h2 className={`mt-4 ${TITLE_XL} text-ink`}>{children}</h2>
        {text && <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-body sm:text-lg">{text}</p>}
        {action && <div className="mt-8">{action}</div>}
      </Reveal>
    </Container>
  );
}

/**
 * A large title held on the left, and what it is about in rows on the right.
 * Rows: [{ title, text?, to? }], in large light type with a line between.
 * `numbered` for steps in an order. `left` goes under the title's words,
 * `children` above the rows, `after` below them. `tight`: closer together with
 * a smaller title, for reading.
 */
export function IndexSection({ id, eyebrow, title, text, rows = [], numbered = false, tight = false, left, children, after }) {
  const List = numbered ? 'ol' : 'ul';
  return (
    <section id={id} className={`${SECTION_OFFSET} ${tight ? 'py-8 sm:py-12' : 'py-16 sm:py-24'}`}>
      <Container className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="min-w-0 lg:sticky lg:top-28 lg:col-span-5 lg:self-start">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h2 className={`mt-3 ${tight ? TITLE_ROW : LEAD} text-ink [overflow-wrap:anywhere]`}>{title}</h2>
          {text && <p className="mt-5 max-w-md leading-relaxed text-body">{text}</p>}
          {left && <div className="mt-6">{left}</div>}
        </div>
        <div className="min-w-0 lg:col-span-7">
          {children}
          {rows.length > 0 && (
            <List className={`border-t border-white/15 ${children ? 'mt-8' : ''}`}>
              {rows.map((row, i) => <IndexRow key={`${row.title}-${i}`} row={row} n={numbered ? i + 1 : undefined} />)}
            </List>
          )}
          {after}
        </div>
      </Container>
    </section>
  );
}

function IndexRow({ row, n }) {
  const inner = (
    <>
      {n !== undefined && <span className="w-8 shrink-0 pt-1.5 text-sm text-accent sm:w-10" aria-hidden="true">{String(n).padStart(2, '0')}</span>}
      <div className="min-w-0 flex-1">
        <h3 className={`${TITLE_ROW} text-ink [overflow-wrap:anywhere]`}>{row.title}</h3>
        {row.text && <p className="mt-2 max-w-xl text-sm leading-relaxed text-body sm:text-base">{row.text}</p>}
      </div>
      {row.to && <ArrowUpRight className="mt-1.5 h-5 w-5 shrink-0 text-accent transition-transform duration-300 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:translate-x-1" aria-hidden="true" />}
    </>
  );
  const line = 'flex gap-4 border-b border-white/15 py-6 sm:py-7';
  return (
    <li>
      {row.to
        ? <Link to={row.to} className={`group ${line} transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent`}>{inner}</Link>
        : <div className={line}>{inner}</div>}
    </li>
  );
}

/** A screenshot at the page's full width, readable, with rounded corners. */
export function WideScreen({ src, alt = '' }) {
  return (
    <Reveal className={`${GUTTER} py-6`} y={80}>
      <img src={mediaUrl(src)} alt={alt} loading="lazy" className={`mx-auto aspect-[16/10] w-full max-w-6xl border border-white/15 object-cover object-top ${RADIUS}`} />
    </Reveal>
  );
}

/** The products OKJTechnologies builds itself, turning in front of their names. */
export function Products() {
  const { data, isLoading } = useProjects();
  const { look, dialog } = useQuickLook();
  const products = inStudioOrder(live(data).filter((p) => p.type === 'flagship' && p.gallery?.some(Boolean))).slice(0, 7);
  if (isLoading) return <Container className="py-24"><CardGridSkeleton count={2} className="lg:grid-cols-2" /></Container>;
  if (!products.length) return null;
  return (
    <>
      <CardDeck
        id="flagship"
        eyebrow="Our own products"
        line={`${products.map((p) => p.title.split(' ').slice(0, 3).join(' ')).join(' · ')} ·`}
        pace={60}
        titleClass={CARD_TITLE_SMALL}
        cards={products.map((p) => ({
          title: p.title,
          tag: p.category?.split(/[,/]/)[0]?.trim(),
          text: p.tagline,
          frame: { src: mediaUrl(picturesOf(p)[0]), alt: `${p.title} on screen` },
          more: { label: 'A quick look', about: p.title, onClick: () => look('project', products, p, { eyebrow: 'Our own products', title: 'Products We Build and Run' }) },
        }))}
      />
      {dialog}
      <Container className="pt-6 text-center"><PillLink to="/projects/flagship" variant="outline" arrow>How Flagship Products Are Built</PillLink></Container>
    </>
  );
}

/** The way in, at the end of every studio page: a card that grows to fill the screen. The words are the CMS's unless the page has its own. */
export function ClosingCard({ eyebrow, title, text, to = '/contact' }) {
  const { setting } = useSettings();
  return (
    <ExpandCard media={<MediaFill src={setting('bg_home_cta') || setting('hero_home_video_1') || DEFAULT_HERO} />}>
      <div>
        <Eyebrow>{eyebrow || setting('cta_badge', 'Get in touch')}</Eyebrow>
        <h2 className={`mt-4 max-w-5xl ${TITLE_XL} text-ink`}>{title || setting('cta_title', 'Have a platform in mind?')}</h2>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-body sm:text-lg">{text || setting('cta_subtitle', 'Share a short brief. It will be mapped against the people the platform needs to serve, scoped into clear stages and returned with a realistic path to launch.')}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <PillLink to={to} variant="dark" size="lg">Start a Project</PillLink>
          <PillLink to="/book" variant="glass" size="lg" arrow>Book a Call</PillLink>
        </div>
      </div>
    </ExpandCard>
  );
}
