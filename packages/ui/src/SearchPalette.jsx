import { DIALOG } from './dialogLook.js';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, History, Search, X } from 'lucide-react';
import { labelCase } from './labelCase.js';
import { groupItems, indexItems, searchItems } from './searchItems.js';

/* How many of a group show before "Show all". */
const FEW = 5;
const NONE = [];
/* The fewest letters worth asking a server about. */
const SHORTEST = 2;

/**
 * Whether the search is open, with its keys: Ctrl or ⌘ and K, or "/" while
 * not typing (`slash: false` leaves that key to the page). Off unless `on`.
 */
export function useSearchKeys(on, { slash: withSlash = true } = {}) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const onKey = (e) => {
      const command = (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k';
      const typing = e.target?.closest?.('input, textarea, select, [contenteditable]');
      const slash = withSlash && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing;
      if ((!command && !slash) || e.defaultPrevented || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on, withSlash]);
  return [open, setOpen];
}

/** The bar's search button: an icon, and any words given to it. */
export function SearchButton({ className = '', onClick, children, ...rest }) {
  return (
    <button type="button" onClick={onClick} aria-label="Search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" title="Search (Ctrl K)" className={className} {...rest}>
      <Search className="h-5 w-5" aria-hidden="true" />
      {children}
    </button>
  );
}

/** What someone picked before, in this tab only: a record's name can be someone's. */
const recents = {
  read(key) {
    try { return key ? JSON.parse(sessionStorage.getItem(key)) ?? [] : []; } catch { return []; }
  },
  add(key, { to, title, text }) {
    try { sessionStorage.setItem(key, JSON.stringify([{ to, title, text }, ...recents.read(key).filter((item) => item.to !== to || item.title !== title)].slice(0, FEW))); } catch { /* private window: none kept */ }
  },
};

/** What the project's server finds for `query`: asked once typing pauses, a late answer to an older query ignored. */
function useFound(find, query) {
  const [found, setFound] = useState({ query: '', items: [] });
  const ask = useRef(find);
  useEffect(() => { ask.current = find; });
  const on = Boolean(find) && query.length >= SHORTEST;
  useEffect(() => {
    if (!on) return undefined;
    const stop = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const items = await ask.current(query, { signal: stop.signal });
        if (!stop.signal.aborted) setFound({ query, items: items ?? [] });
      } catch {
        if (!stop.signal.aborted) setFound({ query, items: [], failed: true });
      }
    }, 250);
    return () => { clearTimeout(timer); stop.abort(); };
  }, [on, query]);
  if (!on) return { items: [], waiting: false, failed: false };
  const waiting = found.query !== query;
  return { items: found.items, waiting, failed: !waiting && Boolean(found.failed) };
}

/**
 * The kit's search window, for a site's top bar (@okjt/site `site.search`) and
 * a dashboard's header (@okjt/dashboard `shell.search`). Lifted from TenaFi's
 * dashboard search. An item is { to, title, text?, keywords?, group?, icon?,
 * image? }.
 *
 * - `items`: searched here, in the browser, as someone types (part of a word is
 *   enough); `loading` while more are on their way.
 * - `find(query, { signal })`: asks the project's server, from two letters on;
 *   gives a promise of items, shown in the order they come.
 * - `suggestions`: items shown before anyone types.
 * - `recentKey`: keep the last five records picked, under this name, until the
 *   tab closes. Put the person's id in it.
 * - `all(query)`: { to, label } of a page with every result, the last row.
 * - `help`: { to, label }, offered when nothing is found.
 * - `Link`: the app's link component, taking `to`.
 */
export default function SearchPalette({ onClose, Link, items = NONE, loading = false, find, suggestions = NONE, recentKey, all, help, placeholder = 'Search' }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [whole, setWhole] = useState([]);
  // Taken on the first render: the box has the focus by the time effects run.
  const [from] = useState(() => document.activeElement);
  const dialog = useRef(null);
  const list = useRef(null);
  const id = useId();
  const asked = query.trim();
  const index = useMemo(() => indexItems(items), [items]);
  const [recent] = useState(() => recents.read(recentKey));
  const server = useFound(find, asked);
  const waiting = loading || server.waiting;

  // The page with every result, once there is one.
  const page = asked && server.items.length ? all?.(asked) : undefined;
  const { to: allTo, label: allLabel } = page ?? {};

  const { groups, rows, total, every } = useMemo(() => {
    const found = asked
      ? [...searchItems(index, asked), ...groupItems(server.items).map((group) => ({ ...group, records: true }))]
      : [{ title: 'Recent', items: recent.map((item) => ({ ...item, icon: History })) }, { title: 'Suggestions', items: suggestions }].filter((group) => group.items.length);
    const flat = [];
    const add = (row) => ({ ...row, n: flat.push(row) - 1 });
    const shown = found.map(({ title, items: entries, records }) => {
      const open = !asked || whole.includes(title) || entries.length <= FEW + 1;
      return {
        title,
        key: `${title}-${records ? 'found' : 'here'}`,
        rows: [...(open ? entries : entries.slice(0, FEW)).map((item) => add({ item, record: records })), ...(open ? [] : [add({ more: title, size: entries.length })])],
      };
    });
    return {
      total: found.reduce((sum, group) => sum + group.items.length, 0),
      groups: shown,
      every: allTo && add({ item: { to: allTo, label: allLabel }, record: true }),
      rows: flat,
    };
  }, [index, asked, suggestions, whole, recent, server.items, allTo, allLabel]);
  const chosen = Math.min(active, rows.length - 1);
  const rowId = (n) => `${id}-row-${n}`;

  // The browser's own modal dialog: it keeps focus inside, closes on Escape and covers the page.
  useEffect(() => {
    const el = dialog.current;
    if (el.showModal) el.showModal(); else el.setAttribute('open', '');
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (el.close) el.close(); else el.removeAttribute('open');
      if (from?.isConnected) from.focus?.({ preventScroll: true });
    };
  }, [from]);

  const type = (value) => {
    setQuery(value);
    setActive(0);
    setWhole([]);
    list.current?.scrollTo?.({ top: 0 });
  };
  const onKeyDown = (e) => {
    if (!rows.length || e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      const next = (chosen + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length;
      setActive(next);
      document.getElementById(rowId(next))?.scrollIntoView?.({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      e.preventDefault();
      // Records still on screen from the last query aren't what was just typed.
      if (!(server.waiting && rows[chosen]?.record)) document.getElementById(rowId(chosen))?.click();
    }
  };
  // Opened in a new tab, the search stays.
  const leave = (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onClose(); };

  const rowClass = (n) => `flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${n === chosen ? 'bg-tint' : ''}`;
  const option = (n) => ({ id: rowId(n), role: 'option', tabIndex: -1, 'aria-selected': n === chosen, onMouseMove: () => setActive(n) });
  const row = ({ item, more, size, record, n }) => {
    if (more) {
      return <button key={`more-${more}`} type="button" {...option(n)} onClick={() => setWhole((was) => [...was, more])} className={`${rowClass(n)} text-sm font-semibold text-accent`}>{`Show all ${size}`}</button>;
    }
    const Icon = item.icon;
    const inner = (
      <>
        {item.image
          ? <img src={item.image} alt="" loading="lazy" className="h-9 w-9 shrink-0 rounded-xl object-cover" />
          : Icon && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-tint text-ink ring-1 ring-inset ring-line"><Icon className="h-4 w-4" aria-hidden="true" /></span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-ink">{item.title}</span>
          {item.text && <span className="block truncate text-sm text-soft">{item.text}</span>}
        </span>
        <ArrowUpRight className={`h-4 w-4 shrink-0 text-accent ${n === chosen ? '' : 'opacity-0'}`} aria-hidden="true" />
      </>
    );
    const open = (e) => { if (record && recentKey) recents.add(recentKey, item); leave(e); };
    return /^[a-z]+:/i.test(item.to)
      ? <a key={`${item.to}-${n}`} href={item.to} {...option(n)} onClick={open} className={rowClass(n)}>{inner}</a>
      : <Link key={`${item.to}-${n}`} to={item.to} {...option(n)} onClick={open} className={rowClass(n)}>{inner}</Link>;
  };

  return (
    <dialog
      ref={dialog}
      role="dialog"
      aria-label={placeholder}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`okjt-search m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-surface p-0 font-sans text-body ${DIALOG.nativeBackdrop} sm:mx-auto sm:mt-[12dvh] sm:h-fit sm:w-[min(42rem,calc(100vw-3rem))] sm:rounded-[2rem] sm:border sm:border-line`}
    >
      <div className="flex h-full flex-col sm:max-h-[min(40rem,76dvh)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-line py-3 pl-5 pr-3">
          <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          {/* The window is this box while it's open, so a project's focus outline would draw a second frame inside it. */}
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-label={placeholder}
            aria-expanded={rows.length > 0}
            aria-controls={`${id}-list`}
            aria-autocomplete="list"
            aria-activedescendant={rows.length ? rowId(chosen) : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder={placeholder}
            value={query}
            onChange={(e) => type(e.target.value)}
            onKeyDown={onKeyDown}
            className="min-w-0 flex-1 !border-0 bg-transparent p-0 py-2 text-base text-ink !shadow-none !outline-none placeholder:text-faint"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-body transition-colors hover:bg-tint hover:text-ink"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>

        <p role="status" className="sr-only">{asked && !server.waiting && !server.failed && !(loading && !total) ? `${total} ${total === 1 ? 'result' : 'results'}` : ''}</p>
        <div ref={list} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${rows.length ? 'p-2 sm:p-3' : ''}`}>
          <div id={`${id}-list`} role="listbox" aria-label="Results">
            {groups.map((group) => (
              <div key={group.key} role="group" aria-label={labelCase(group.title)} className="pb-2">
                <p aria-hidden="true" className="px-3 pb-1 pt-3 text-sm font-semibold text-accent">{labelCase(group.title)}</p>
                {group.rows.map(row)}
              </div>
            ))}
            {every && (
              <div className="border-t border-line pt-2">
                <Link to={every.item.to} {...option(every.n)} onClick={leave} className={`${rowClass(every.n)} text-sm font-semibold text-accent`}>{labelCase(every.item.label)}</Link>
              </div>
            )}
          </div>
          {asked && rows.length > 0 && waiting && <p className="px-3 py-2 text-sm text-soft">Searching…</p>}
          {asked && server.failed && <p role="alert" className="px-5 py-8 text-center text-soft">The search isn’t answering. Try again in a moment.</p>}
          {asked && !rows.length && !server.failed && (waiting
            ? <p className="px-5 py-8 text-center text-soft">Searching…</p>
            : (
              <div className="px-5 py-8 text-center">
                <p className="text-ink [overflow-wrap:anywhere]">Nothing found for “{asked}”.</p>
                <p className="mt-1 text-sm text-soft">Try a shorter or different word.</p>
                {help && <Link to={help.to} onClick={leave} className="mt-4 inline-block text-sm font-semibold text-accent hover:text-ink">{labelCase(help.label)}</Link>}
              </div>
            ))}
        </div>

        {rows.length > 0 && (
          <p aria-hidden="true" className="hidden shrink-0 gap-5 border-t border-line px-6 py-3 text-sm text-muted lg:flex">
            <span>↑ ↓ to move</span><span>Enter to open</span><span>Esc to close</span>
          </p>
        )}
      </div>
    </dialog>
  );
}
