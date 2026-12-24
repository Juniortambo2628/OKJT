import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useSite } from './SiteProvider.js';
import { labelCase } from './labelCase.js';
import { indexItems, pagesOf, searchItems } from './searchItems.js';

/* How many of a group show before "Show all". */
const FEW = 5;
const none = () => undefined;

/**
 * Whether the search is open, with its keys: Ctrl or ⌘ and K, or "/" while
 * not typing. Off without `site.search`.
 */
export function useSearchKeys(on) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const onKey = (e) => {
      const command = (e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k';
      const typing = e.target?.closest?.('input, textarea, select, [contenteditable]');
      const slash = e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !typing;
      if ((!command && !slash) || e.defaultPrevented || document.querySelector('dialog[open], [aria-modal="true"]')) return;
      e.preventDefault();
      setOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [on]);
  return [open, setOpen];
}

/** The bar's search button. */
export function SearchButton({ className = '', onClick }) {
  return (
    <button type="button" onClick={onClick} aria-label="Search" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" title="Search (Ctrl K)" className={className}>
      <Search className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}

/**
 * Search across the whole site, from its top bar (lifted from TenaFi's
 * dashboard search). `site.search` switches it on:
 *
 *   search: true                    the pages in `site.seo.pages`
 *   search: { useItems, … }         those, and your own content
 *
 * - `useItems()`: a hook, run only while the search is open, so its data is
 *   fetched when someone searches. It gives [{ to, title, text?, keywords?,
 *   group?, icon? }]: `text` shows under the title, `keywords` are searched but
 *   not shown, `group` is the heading it goes under. Give undefined while loading.
 * - `suggestions`: the same kind of items, shown before anyone types.
 * - `help`: { to, label }, offered when nothing is found.
 * - `placeholder`, and `pages: false` to leave the site's pages out.
 */
export default function SiteSearch({ onClose }) {
  const { search, seo } = useSite();
  const { useItems = none, suggestions = [], help, placeholder = 'Search the site', pages = true } = search === true ? {} : search;
  const own = useItems();
  const loading = useItems !== none && !own;
  const index = useMemo(() => {
    const items = own ?? [];
    const listed = new Set(items.map((item) => item.to));
    return indexItems([...(pages ? pagesOf(seo).filter((page) => !listed.has(page.to)) : []), ...items]);
  }, [own, pages, seo]);

  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [whole, setWhole] = useState([]);
  // Taken on the first render: the box has the focus by the time effects run.
  const [from] = useState(() => document.activeElement);
  const dialog = useRef(null);
  const list = useRef(null);
  const id = useId();
  const asked = query.trim();

  const { groups, rows, total } = useMemo(() => {
    const found = asked ? searchItems(index, asked) : suggestions.length ? [{ title: 'Suggestions', items: suggestions }] : [];
    const flat = [];
    const add = (row) => ({ ...row, n: flat.push(row) - 1 });
    return {
      total: found.reduce((sum, group) => sum + group.items.length, 0),
      groups: found.map(({ title, items }) => {
        const all = !asked || whole.includes(title) || items.length <= FEW + 1;
        return { title, rows: [...(all ? items : items.slice(0, FEW)).map((item) => add({ item })), ...(all ? [] : [add({ more: title, count: items.length })])] };
      }),
      rows: flat,
    };
  }, [index, asked, suggestions, whole]);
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
      document.getElementById(rowId(chosen))?.click();
    }
  };
  // Opened in a new tab, the search stays.
  const leave = (e) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey) onClose(); };

  const rowClass = (n) => `flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left ${n === chosen ? 'bg-tint' : ''}`;
  const option = (n) => ({ id: rowId(n), role: 'option', tabIndex: -1, 'aria-selected': n === chosen, onMouseMove: () => setActive(n) });
  const row = ({ item, more, count, n }) => {
    if (more) {
      return <button key={`more-${more}`} type="button" {...option(n)} onClick={() => setWhole((was) => [...was, more])} className={`${rowClass(n)} text-sm font-semibold text-accent`}>{`Show all ${count}`}</button>;
    }
    const Icon = item.icon;
    const inner = (
      <>
        {Icon && <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-tint text-ink ring-1 ring-inset ring-line"><Icon className="h-4 w-4" aria-hidden="true" /></span>}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-ink">{item.title}</span>
          {item.text && <span className="block truncate text-sm text-soft">{item.text}</span>}
        </span>
        <ArrowUpRight className={`h-4 w-4 shrink-0 text-accent ${n === chosen ? '' : 'opacity-0'}`} aria-hidden="true" />
      </>
    );
    return /^[a-z]+:/i.test(item.to)
      ? <a key={`${item.to}-${n}`} href={item.to} {...option(n)} onClick={leave} className={rowClass(n)}>{inner}</a>
      : <Link key={`${item.to}-${n}`} to={item.to} {...option(n)} onClick={leave} className={rowClass(n)}>{inner}</Link>;
  };

  return (
    <dialog
      ref={dialog}
      aria-label={placeholder}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="okjt-search m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-surface p-0 font-sans text-body backdrop:bg-black/60 backdrop:backdrop-blur-sm sm:mx-auto sm:mt-[12dvh] sm:h-fit sm:w-[min(42rem,calc(100vw-3rem))] sm:rounded-[1.75rem] sm:border sm:border-line"
    >
      <div className="flex h-full flex-col sm:max-h-[min(40rem,76dvh)]">
        <div className="flex shrink-0 items-center gap-3 border-b border-line py-3 pl-5 pr-3">
          <Search className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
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
            className="min-w-0 flex-1 border-0 bg-transparent p-0 py-2 text-base text-ink outline-none placeholder:text-faint focus:ring-0"
          />
          <button type="button" onClick={onClose} aria-label="Close search" className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-body transition-colors hover:bg-tint hover:text-ink"><X className="h-4 w-4" aria-hidden="true" /></button>
        </div>

        <p role="status" className="sr-only">{asked && !(loading && !total) ? `${total} ${total === 1 ? 'result' : 'results'}` : ''}</p>
        <div ref={list} className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${rows.length ? 'p-2 sm:p-3' : ''}`}>
          <div id={`${id}-list`} role="listbox" aria-label="Results">
            {groups.map((group) => (
              <div key={group.title} role="group" aria-label={labelCase(group.title)} className="pb-2">
                <p aria-hidden="true" className="px-3 pb-1 pt-3 text-sm font-semibold text-accent">{labelCase(group.title)}</p>
                {group.rows.map(row)}
              </div>
            ))}
          </div>
          {asked && !rows.length && (loading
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
