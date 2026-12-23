import { useEffect, useId, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import MediaFrame from './MediaFrame.js';
import PhoneFrame from './PhoneFrame.js';
import { labelCase } from './labelCase.js';
import { onTabKeys, showTab } from './tabKeys.js';

/** The item's logo, icon or first letter. */
function Mark({ item, large = false }) {
  const Icon = item.icon;
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center overflow-hidden font-bold ${item.logo ? 'bg-white text-[#1a1a1a]' : 'bg-tint text-ink'} ring-1 ring-inset ring-line ${large ? 'h-16 w-16 rounded-2xl text-2xl' : 'h-10 w-10 rounded-xl text-base'}`}>
      {item.logo ? <img src={item.logo} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain p-1" />
        : Icon ? <Icon className={large ? 'h-7 w-7' : 'h-4 w-4'} /> : String(item.name).trim().charAt(0)}
    </span>
  );
}

/** Where the address can land: an unseen mark for each item, and the choice that follows "#item". */
function AddressMarks({ items, onPick }) {
  const { hash, key } = useLocation();
  const pick = useRef(onPick);
  pick.current = onPick;
  const ids = items.map((item) => item.id).join('|');
  useEffect(() => {
    let asked = hash.slice(1);
    try { asked = decodeURIComponent(asked); } catch { /* as it came */ }
    if (asked && ids.split('|').includes(asked)) pick.current(asked);
    // `key`: the same link followed twice opens its part again.
  }, [hash, key, ids]);
  return items.map((item) => <span key={item.id} id={item.id} aria-hidden="true" className="absolute -top-28" />);
}

const TILT = ['lg:translate-y-2.5 lg:-rotate-3', 'lg:rotate-3'];

function Screen({ screen, className }) {
  return (
    <figure className={`m-0 w-full motion-reduce:![rotate:none] motion-reduce:![translate:none] ${className}`}>
      {screen.content
        ? <PhoneFrame scroll label={screen.label || screen.caption}>{screen.content}</PhoneFrame>
        : <MediaFrame media={screen.media} variant="phone" />}
      {screen.caption && <figcaption className="mt-3 text-center text-sm font-semibold text-white/70">{labelCase(screen.caption)}</figcaption>}
    </figure>
  );
}

/**
 * A list down the left with a thin line beside it, and a dark card on the right
 * with the chosen one: its name, a line about it, up to two phones, and arrows
 * to step through. Lifted from TenaFi's "Trusted by hosts and local businesses".
 * On a phone the list is a row to swipe, with the card under it.
 *
 *   <ShowcaseTabs label="Clients" heading={<SectionHeading align="left" title="Trusted by" />}
 *     items={[{ id: 'a', name: 'Example House', note: 'Guest house', logo: '/a.png',
 *       screens: [{ media: 'signUp', caption: 'Sign-up' }, { media: 'online', caption: 'Once online' }] }]} />
 *
 * For a dashboard-like summary in place of phones, give an item `render()`.
 *
 * @param {Array} items     { id, name, note?, logo? | icon?, action?, screens?: [{ media | content, caption?, label? }], render?() }
 * @param {string} label    Names the list for screen readers
 * @param {ReactNode} [heading]  Above the list
 * @param {string} [value], {Function} [onChange]  To control which one is open
 * @param {string} [panelClassName]
 * @param {boolean} [hash]  "#id" in the address opens that item, so links to a part of a page keep working
 * @param {boolean} [keep]  Every panel stays on the page, the others hidden: their words and links can
 *   still be read by search engines, and what someone typed or ticked in one is there when they come back
 */
export default function ShowcaseTabs({ items, label, heading, value, onChange, panelClassName = '', hash = false, keep = false }) {
  const id = useId();
  const row = useRef(null);
  // Nothing chosen yet is the first item, also when an earlier one arrives later.
  const [own, setOwn] = useState(null);
  const chosen = value ?? own;
  // Phones: the row follows the choice, also when it comes from the arrows or from outside,
  // and stays on the first item when one arrives before it.
  useEffect(() => showTab(row.current), [chosen, items[0]?.id]);
  if (!items.length) return null;
  const found = items.findIndex((item) => item.id === chosen);
  const index = found < 0 ? 0 : found;
  const active = items[index];
  const pick = (next) => { setOwn(next); onChange?.(next); };
  const go = (n) => pick(items[(n + items.length) % items.length].id);
  const arrow = 'flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20';

  const panel = (item) => {
    if (item.render) return <div className="w-full flex-1">{item.render()}</div>;
    const screens = (item.screens || []).slice(0, 2);
    return (
      <>
        <div className="flex w-full items-center gap-4 rounded-3xl border border-line bg-surface/85 p-5 backdrop-blur-xl">
          <Mark item={item} large />
          <div className="min-w-0">
            <h3 className="font-display text-2xl tracking-tight text-ink">{item.name}</h3>
            {item.note && <p className="mt-1 text-sm text-soft">{item.note}</p>}
            {item.action && <div className="mt-3">{item.action}</div>}
          </div>
        </div>
        {screens.length > 0 && (
          <div key={item.id} className={`grid w-full gap-3 sm:gap-5 lg:gap-10 ${screens.length > 1 ? 'max-w-lg grid-cols-2' : 'max-w-[15rem] grid-cols-1'}`}>
            {screens.map((screen, n) => <Screen key={n} screen={screen} className={screens.length > 1 ? TILT[n] : 'lg:-rotate-2'} />)}
          </div>
        )}
      </>
    );
  };

  return (
    <div className={`okjt-showcase grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12${hash ? ' relative' : ''}`}>
      {hash && <AddressMarks items={items} onPick={pick} />}
      {/* min-w-0: the row scrolls inside the page on phones instead of widening it. */}
      <div className="min-w-0 lg:col-span-5">
        {heading}
        <div ref={row} role="tablist" aria-label={label} className={`-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:border-l lg:border-line-strong lg:px-0 lg:pb-0 ${heading ? 'mt-8 lg:mt-10' : ''}`}>
          {items.map((item, n) => {
            const on = n === index;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-selected={on}
                aria-controls={keep ? `${id}-panel-${item.id}` : `${id}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => go(n)}
                onKeyDown={(e) => onTabKeys(e, n, items.length, go)}
                className={`relative flex shrink-0 snap-start items-center gap-3 rounded-full py-2 pl-2 pr-4 text-left transition-colors lg:w-full lg:rounded-none lg:bg-transparent lg:py-3 lg:pl-6 ${on ? 'bg-fill text-on-ink lg:text-ink lg:before:absolute lg:before:-left-px lg:before:top-0 lg:before:h-full lg:before:w-0.5 lg:before:bg-ink' : 'bg-surface/70 text-muted hover:text-ink'}`}
              >
                <Mark item={item} />
                <span className="min-w-0">
                  <span className="block whitespace-nowrap text-sm font-semibold lg:whitespace-normal lg:text-base lg:font-medium">{item.name}</span>
                  {item.note && <span className="hidden text-xs text-faint lg:block">{item.note}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div
        {...(keep ? {} : { id: `${id}-panel`, role: 'tabpanel', 'aria-labelledby': `${id}-tab-${active.id}` })}
        className={`relative isolate flex min-w-0 flex-col items-center gap-6 overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,var(--color-panel),var(--color-ink-deep))] p-5 sm:p-8 lg:col-span-7 lg:gap-8 lg:p-10 ${panelClassName}`}
      >
        {keep ? items.map((item) => (
          <div key={item.id} id={`${id}-panel-${item.id}`} role="tabpanel" aria-labelledby={`${id}-tab-${item.id}`} hidden={item !== active} className={item === active ? 'flex w-full flex-1 flex-col items-center gap-6 lg:gap-8' : undefined}>
            {panel(item)}
          </div>
        )) : panel(active)}
        {items.length > 1 && (
          <div className="flex items-center gap-4 text-sm text-white/80">
            <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous"><ChevronLeft className="h-5 w-5" aria-hidden="true" /></button>
            <span aria-live="polite">{index + 1} / {items.length}</span>
            <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next"><ChevronRight className="h-5 w-5" aria-hidden="true" /></button>
          </div>
        )}
      </div>
    </div>
  );
}
