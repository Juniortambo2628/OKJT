import { Compass, FileText, FolderKanban, Layers, Plug } from 'lucide-react';
import { clip, strip } from './text.js';

/** Only what the CMS marks as live. */
const live = (items) => (Array.isArray(items) ? items.filter((item) => item.is_active !== false && item.is_published !== false) : []);
const words = (...parts) => parts.flat().map(strip).filter(Boolean).join(' ');

/** Everything on the site as the top bar's search wants it (`site.search`): [{ to, title, text, keywords, group, icon }]. */
export function itemsOf({ services, projects, insights, pillars, integrations }) {
  return [
    ...live(services).map((s) => ({ to: `/services/${s.slug}`, title: s.title, text: clip(s.description, 120), keywords: words(s.category, s.content), group: 'Services', icon: Layers })),
    ...live(projects).map((p) => ({ to: `/projects/${p.slug}`, title: p.title, text: p.tagline || clip(p.description, 120), keywords: words(p.client_name, p.category, p.technologies ?? [], p.focus_areas ?? [], p.description, p.problem, p.methodology, p.outcome), group: 'Projects', icon: FolderKanban })),
    ...(integrations ?? []).map((i) => ({ to: `/integrations#${i.id}`, title: i.title, text: clip(i.intro, 120), keywords: words((i.steps ?? []).map((s) => `${s.title} ${s.text}`)), group: 'Integrations', icon: Plug })),
    ...live(insights).map((a) => ({ to: `/insights/${a.slug}`, title: a.title, text: strip(a.excerpt), keywords: words(a.category, a.content), group: 'Insights', icon: FileText })),
    ...live(pillars).map((p) => ({ to: `/our-approach/${p.slug}`, title: p.title, text: strip(p.overview), keywords: words(p.content), group: 'Approach', icon: Compass })),
  ];
}
