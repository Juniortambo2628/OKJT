/* What the bar's three menus hold, as columns of links (lib/menus.js fills them from the CMS). */

/** What the work changed, beside the projects themselves. */
export const PROOF = [{ to: '/client-impact', label: 'Client impact' }, { to: '/projects/flagship', label: 'Flagship products' }];

/** The free tools, offered at the foot of the Services menu. */
export const TOOLS = [
  { to: '/tools/site-check', label: 'Site check' },
  { to: '/tools/estimate', label: 'Cost estimator' },
  { to: '/tools/launch-checklist', label: 'Launch checklist' },
];

const count = (n) => `${n} ${n === 1 ? 'project' : 'projects'}`;

/** Services under the approach pillar they belong to (or their category). */
export function serviceColumns(services) {
  const groups = new Map();
  for (const service of services) {
    const key = service.pillar ? `p${service.pillar.id}` : `c${service.category || 'Other'}`;
    if (!groups.has(key)) {
      groups.set(key, {
        title: service.pillar?.title || service.category || 'Services',
        to: service.pillar ? `/our-approach/${service.pillar.slug}` : '/services',
        items: [],
      });
    }
    groups.get(key).items.push({ to: `/services/${service.slug}`, label: service.title });
  }
  return [...groups.values()];
}

/** Client work by sector (each opens its tab on /projects), then the studio's own products. */
export function workColumns(sectors, products) {
  // One link per product name (a product may be listed twice).
  const own = products.map((p) => ({ to: `/projects/${p.slug}`, label: p.title.split(':')[0] })).filter((p, i, all) => all.findIndex((o) => o.label === p.label) === i);
  return [
    { title: 'Client work, by sector', to: '/projects', wide: true, items: sectors.map((g) => ({ to: `/projects#sector-${g.id}`, label: g.label, note: count(g.projects.length) })) },
    { title: 'Our own products', to: '/projects/flagship', wide: true, items: own },
  ].filter((c) => c.items.length);
}

/** Who the studio is and how to reach it, how it builds, and its principles. */
export function studioColumns(pillars, booking) {
  return [
    { title: 'The studio', items: [
      { to: '/about', label: 'About', note: 'Who builds these' },
      { to: '/how-we-work', label: 'How we work', note: 'Stages, price and support' },
      { to: '/contact', label: 'Contact', note: 'Send a short brief' },
      // Once a booking link is set (Settings > Contact details).
      booking && { to: '/book', label: 'Book a call', note: 'In your own time zone' },
    ].filter(Boolean) },
    { title: 'How we build', items: [
      { to: '/integrations', label: 'Integrations', note: 'M-Pesa, cards, SMS and sign-in' },
      { to: '/kit', label: 'The OKJT Kit', note: 'What every platform starts with' },
    ] },
    { title: 'Our approach', to: '/our-approach', wide: true, items: pillars.map((p) => ({ to: `/our-approach/${p.slug}`, label: p.title })) },
  ].filter((c) => c.items.length);
}
