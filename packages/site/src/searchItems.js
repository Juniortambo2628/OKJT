import { AppWindow } from 'lucide-react';

/** Plain, comparable words: no accents, capitals or marks, so "mpesa" finds "M-Pesa". */
export const plain = (text) => String(text ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/['’\u2010\u2011-]/g, '')
  .replace(/[^\p{L}\p{N}]+/gu, ' ')
  .trim();

/** Items made ready to search, once: the slow part of a long list. */
export const indexItems = (items) => items.map((item) => ({ item, title: ` ${plain(item.title)}`, text: ` ${plain(item.text)}`, more: ` ${plain(item.keywords)}` }));

// Up to three letters only start a word ("ui", "nda"); longer ones can be inside one ("commerce" in "e-commerce").
const has = (words, term) => words.includes(` ${term}`) || (term.length > 3 && words.includes(term));

function score(entry, terms, all) {
  let total = 0;
  for (const term of terms) {
    const points = entry.title.includes(` ${term}`) ? 6 : has(entry.title, term) ? 4 : has(entry.text, term) ? 2 : has(entry.more, term) ? 1 : 0;
    if (!points) return 0;
    total += points;
  }
  if (entry.title.startsWith(` ${all}`)) total += 6;
  else if (entry.title.includes(` ${all}`)) total += 3;
  return total / terms.length + (entry.title === ` ${all}` ? 10 : 0);
}

/**
 * The items that hold every word of `query`, in groups: the best match first,
 * and its group first. [{ title, items }]
 */
export function searchItems(index, query) {
  const all = plain(query);
  if (!all) return [];
  const terms = all.split(' ');
  const found = index
    .map((entry, order) => ({ item: entry.item, order, points: score(entry, terms, all) }))
    .filter((hit) => hit.points)
    .sort((a, b) => b.points - a.points || a.order - b.order);
  const groups = new Map();
  for (const { item } of found) {
    const name = item.group ?? 'Pages';
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name).push(item);
  }
  return [...groups].map(([title, items]) => ({ title, items }));
}

/** The site's own pages, from `site.seo.pages`: their titles without the site's name. A page's `keywords` are searched too. */
export function pagesOf(seo) {
  return Object.entries(seo?.pages ?? {})
    .filter(([, page]) => page.indexable !== false && page.title)
    .map(([to, page]) => ({ to, title: to === '/' ? 'Home' : page.title.split(/\s[|–—]\s/)[0], text: page.description, keywords: page.keywords, group: 'Pages', icon: AppWindow }));
}
