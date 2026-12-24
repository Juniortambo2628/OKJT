import { Link } from 'react-router-dom';
import { ArrowUpRight, CheckCircle2, ChevronRight, Lightbulb } from 'lucide-react';
import { Container, Eyebrow, SECTION_OFFSET, ShowcaseTabs, useScrollSpy } from '@okjt/site';
import { LEAD, SHOWCASE, ShowcaseCard } from '@okjt/site/studio';
import { labelCase } from '@okjt/ui';
import Html from './Html';
import { mediaUrl } from '../lib/media';

/**
 * A list of short lines inside a glass card or a dialog: [{ title, text?, to?, onOpen? }].
 * With `onOpen` a plain click opens the quick look; the link stays a link, so
 * it can still be opened in a new tab and found by a search engine.
 */
export function Lines({ items, numbered = false }) {
  const List = numbered ? 'ol' : 'ul';
  return (
    <List className="border-t border-white/10">
      {items.map((item, i) => <Line key={`${item.title}-${i}`} item={item} n={numbered ? i + 1 : undefined} />)}
    </List>
  );
}

function Line({ item, n }) {
  const Go = item.onOpen ? ChevronRight : ArrowUpRight;
  const inner = (
    <>
      {n !== undefined && <span className="w-7 shrink-0 text-sm leading-6 text-accent" aria-hidden="true">{String(n).padStart(2, '0')}</span>}
      <span className="min-w-0 flex-1">
        <span className="block font-medium leading-6 text-ink [overflow-wrap:anywhere]">{item.title}</span>
        {item.text && <span className="mt-0.5 block text-sm leading-relaxed text-soft">{item.text}</span>}
      </span>
      {item.to && <Go className="mt-1 h-4 w-4 shrink-0 text-accent transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />}
    </>
  );
  const line = 'flex gap-3 border-b border-white/10 py-3.5';
  if (!item.to) return <li className={line}>{inner}</li>;
  const quick = (e) => {
    if (!item.onOpen || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    item.onOpen();
  };
  return (
    <li>
      <Link to={item.to} onClick={quick} aria-haspopup={item.onOpen ? 'dialog' : undefined} className={`group ${line} transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent`}>{inner}</Link>
    </li>
  );
}

/** What comes with it, ticked, in two columns where there is room. */
export function Ticks({ title, items }) {
  return (
    <div>
      <Eyebrow>{title}</Eyebrow>
      <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm text-body sm:grid-cols-2">
        {items.map((item) => <li key={item} className="flex gap-2.5"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />{item}</li>)}
      </ul>
    </div>
  );
}

export function Tip({ title = 'Good to know', children }) {
  return (
    <div className="flex gap-4 rounded-2xl border border-white/15 bg-black/20 p-5">
      <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
      <div>
        <p className="text-sm text-accent">{labelCase(title)}</p>
        <p className="mt-1 text-sm leading-relaxed text-ink/90">{children}</p>
      </div>
    </div>
  );
}

/**
 * A part of a page told in sections, on two sides (Mkreativity's "Your work";
 * Kevin, 23 December 2026): the sections down the left, the chosen one in a
 * glass card on the right. Every section stays on the page, and "#id" opens
 * its own, so old links and search engines still find all of it.
 *   items [{ id, name, note?, icon?, image? (a screenshot), meta?, tag?, title?, body, actions? }]
 */
export function TabSection({ id, eyebrow, title, text, items, className = 'py-16 sm:py-24' }) {
  if (!items.length) return null;
  return (
    <section id={id} className={`${SECTION_OFFSET} ${className}`}>
      <Container>
        <ShowcaseTabs
          hash
          keep
          fit
          label={eyebrow || (typeof title === 'string' ? title : 'Sections')}
          heading={(
            <>
              {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
              {title && <h2 className={`mt-3 ${LEAD} text-balance text-ink`}>{title}</h2>}
              {text && <p className="mt-4 max-w-md leading-relaxed text-body">{text}</p>}
            </>
          )}
          panelClassName={SHOWCASE}
          items={items.map((item) => ({
            id: item.id,
            name: item.name,
            note: item.note,
            icon: item.icon,
            render: () => (
              <ShowcaseCard fit frame={item.image && { src: mediaUrl(item.image), alt: '' }} meta={item.meta} tag={item.tag} title={item.title || item.name} actions={item.actions}>
                {item.body}
              </ShowcaseCard>
            ),
          }))}
        />
      </Container>
    </section>
  );
}

/**
 * A long text (a legal document, an article): its headings down the left, in
 * view while it is read, and all of the text in one glass card on the right.
 *   parts [{ id, title?, body }]
 */
export function Reading({ label = 'Contents', parts }) {
  const active = useScrollSpy(parts.map((p) => p.id));
  const links = parts.length > 1;
  return (
    <Container className="py-14 sm:py-20">
      <div className={links ? 'grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-12' : 'mx-auto max-w-4xl'}>
        {links && (
          <nav aria-label={label} className="lg:sticky lg:top-28 lg:col-span-4 lg:max-h-[calc(100dvh-9rem)] lg:self-start lg:overflow-y-auto">
            <Eyebrow>{label}</Eyebrow>
            <ul className="mt-4 columns-1 text-sm sm:columns-2 lg:columns-1 lg:border-l lg:border-line-strong">
              {parts.map((p) => (
                <li key={p.id} className="break-inside-avoid">
                  <Link to={`#${p.id}`} aria-current={active === p.id ? 'true' : undefined} className={`block py-2 transition-colors lg:-ml-px lg:border-l-2 lg:pl-5 ${active === p.id ? 'text-ink lg:border-accent' : 'text-soft hover:text-ink lg:border-transparent'}`}>{p.title || 'Introduction'}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <div className="glass-strong min-w-0 rounded-[1.75rem] p-6 sm:p-10 lg:col-span-8">
          {parts.map((p, i) => (
            <section key={p.id} id={p.id} className={`${SECTION_OFFSET} ${i ? 'mt-10 border-t border-white/10 pt-10' : ''}`}>
              {p.title && <h2 className="!font-display text-2xl !font-light leading-tight tracking-tight !text-ink sm:text-3xl">{p.title}</h2>}
              {p.intro && <p className="mt-4 text-lg leading-relaxed text-body">{p.intro}</p>}
              <Html html={p.body} className={p.title ? 'mt-5' : 'text-lg'} />
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}
