import { Link } from 'react-router-dom';
import { SearchButton, SearchPalette, useSearchKeys } from '@okjt/ui/search';
import { useDashboard } from './DashboardProvider.js';

/** The dashboard's pages, from its sidebar, quick links and account menu, each once. A page's group is searched too. */
function pagesOf({ nav, quickLinks, accountLinks }) {
  const pages = new Map();
  for (const { title, items, group = 'Pages' } of [...nav, { items: quickLinks }, { title: 'Account', group: 'Account', items: accountLinks }]) {
    for (const { path, label, icon, keywords = '' } of items) {
      if (!pages.has(path)) pages.set(path, { to: path, title: label, icon, keywords: `${title ?? ''} ${keywords}`, group });
    }
  }
  return [...pages.values()];
}

/**
 * The header's search, in the kit's search window (@okjt/ui/search), opened by
 * its button or Ctrl / ⌘ K. `shell.search` switches it on: true for the
 * dashboard's pages (`shell.accountLinks` too, under "Account"), or
 *
 *   find(query, { signal })  the project's own records: a promise of
 *                [{ to, title, text?, group?, icon?, image? }] from its server,
 *                which must give only what this person may see
 *   all(query)   { to, label } of the page with every result, the last row
 *   suggestions  items shown before anyone types (the dashboard's pages)
 *   recentKey    keep the last five records picked until the tab closes, under
 *                this name; put the person's id in it
 *   buttonClass  the button's classes, for a header with buttons of its own
 *   placeholder, help, and pages: false to leave the pages out
 *
 * Icons are components, or names for the project's `iconFor`.
 */
export default function DashboardSearch() {
  const { shell, iconFor } = useDashboard();
  const { buttonClass = `flex items-center gap-2 p-2 xl:px-3 rounded-xl text-sm font-medium transition-colors ${shell.headerButtonClass}` } = shell.search;
  const [open, setOpen] = useSearchKeys(true, { slash: false }); // "/" is the page's own search
  return (
    <>
      <SearchButton id="header-search" onClick={() => setOpen(true)} className={buttonClass}>
        <span className="hidden xl:inline">Search</span>
      </SearchButton>
      {open && <Window onClose={() => setOpen(false)} shell={shell} iconFor={iconFor} />}
    </>
  );
}

function Window({ onClose, shell, iconFor }) {
  const { find, all, suggestions, recentKey, placeholder = 'Search', help, pages = true } = shell.search === true ? {} : shell.search;
  const drawn = (items) => items?.map((item) => (typeof item.icon === 'string' ? { ...item, icon: iconFor?.(item.icon) } : item));
  const own = drawn(pagesOf(shell));
  return (
    <SearchPalette
      onClose={onClose}
      Link={Link}
      items={pages ? own : undefined}
      find={find && (async (query, options) => drawn(await find(query, options)))}
      all={all}
      suggestions={drawn(suggestions) ?? own}
      recentKey={recentKey}
      placeholder={placeholder}
      help={help}
    />
  );
}
