import { Link } from 'react-router-dom';
import { AppWindow } from 'lucide-react';
import { SearchPalette } from '@okjt/ui/search';
import { useSite } from './SiteProvider.js';

const none = () => undefined;

/** The site's own pages, from `site.seo.pages`: their titles without the site's name. A page's `keywords` are searched too. */
export function pagesOf(seo) {
  return Object.entries(seo?.pages ?? {})
    .filter(([, page]) => page.indexable !== false && page.title)
    .map(([to, page]) => ({ to, title: to === '/' ? 'Home' : page.title.split(/\s[|–—]\s/)[0], text: page.description, keywords: page.keywords, group: 'Pages', icon: AppWindow }));
}

/**
 * Search across the whole site, from its top bar, in the kit's search window
 * (@okjt/ui/search, which the dashboard's header uses too). `site.search`
 * switches it on:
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
  const { useItems = none, suggestions, help, placeholder = 'Search the site', pages = true } = search === true ? {} : search;
  const own = useItems();
  const listed = new Set((own ?? []).map((item) => item.to));
  const items = [...(pages ? pagesOf(seo).filter((page) => !listed.has(page.to)) : []), ...(own ?? [])];
  return <SearchPalette onClose={onClose} Link={Link} items={items} loading={useItems !== none && !own} suggestions={suggestions} help={help} placeholder={placeholder} />;
}
