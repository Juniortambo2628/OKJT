const WORK = '/assets/images/work';

/** The proof under the headline: figures already on the project pages, for work the studio did. */
export const PROOF = [
  { value: 200, suffix: '+', label: 'patients on the hospital system built for Nyalife' },
  { value: 75, label: 'children at the Toto Tech Fest hackathon, run on Hatua' },
  { value: 20, suffix: '+', label: 'production platforms shipped since 2021' },
];

/** Who the work is for, in the order big jobs come. `sector` is one of lib/sectors.js. */
export const AUDIENCES = [
  {
    sector: 'health',
    title: 'Hospitals & clinics',
    text: 'One record for every visit, from the front desk to the final receipt: queues, consultations, laboratory, pharmacy and billing.',
    frame: { src: `${WORK}/nyalife-hms/01.webp`, alt: 'The hospital management system built for Nyalife, with demonstration data' },
  },
  {
    sector: 'legal',
    title: 'Law & policy',
    text: 'Client portals, courses and knowledge hubs for law firms and the people shaping Africa’s digital laws.',
    frame: { src: `${WORK}/lawyers-hub-digital-policy/01.webp`, alt: 'The Lawyers Hub digital policy website' },
  },
  {
    sector: 'construction',
    title: 'Builders & engineers',
    text: 'Drawings, budgets, photos and conversations in one place, so the site, the office and the owner see the same thing.',
    frame: { src: `${WORK}/najenga/01.webp`, alt: 'Najenga, for construction projects' },
  },
  {
    sector: 'events',
    title: 'Events & festivals',
    text: 'Registration, tickets, teams and the room itself, ready for the one day it all has to work.',
    image: `${WORK}/digital-trade-hackathon/05.webp`,
  },
];

/** The pictures that fly past: people at the events the studio built for, and the products. */
export const FLYING = [
  `${WORK}/digital-trade-hackathon/02.webp`, `${WORK}/tena/10.webp`, `${WORK}/digital-trade-hackathon/01.webp`,
  `${WORK}/naoa/01.webp`, `${WORK}/digital-trade-hackathon/05.webp`, `${WORK}/mkreativity/01.webp`,
  `${WORK}/digital-trade-hackathon/03.webp`, `${WORK}/najenga/04.webp`, `${WORK}/digital-trade-hackathon/06.webp`,
];

/** The products in the order a big organisation cares about; the rest follow, without the studio's own site. */
const ORDER = ['tibu', 'najenga', 'hatua', 'naoa', 'mkreativity', 'tena', 'the-football-experience'];
export const inStudioOrder = (products) => {
  const place = (p) => (ORDER.includes(p.slug) ? ORDER.indexOf(p.slug) : ORDER.length);
  return products.filter((p) => p.slug !== 'okjtech-portfolio').sort((a, b) => place(a) - place(b));
};

/** The client work the Work page opens with; featured projects fill any gap. */
const LEADS = ['nyalife-hms', 'dickson-gitonga-advocates', 'africa-law-tech-festival', 'south-ring-autos'];
export const leadWork = (clients, count = 4) => {
  const pictured = clients.filter((p) => p.gallery?.some(Boolean));
  const chosen = LEADS.map((slug) => pictured.find((p) => p.slug === slug)).filter(Boolean);
  const rest = [...pictured.filter((p) => p.is_featured), ...pictured].filter((p) => !chosen.includes(p));
  return [...new Set([...chosen, ...rest])].slice(0, count);
};

/** "200+ patients, 7 staff roles" as figures: [{ value: '200+', label: 'patients' }, …]. A comma inside a number stays. */
export const figuresOf = (text) => String(text ?? '').split(/,\s+/).map((part) => {
  const [, value, label] = part.match(/^((?:[A-Za-z$]{1,3}\s?)?\d[\d,.]*\+?)\s+(.+)$/) || [];
  return value ? { value, label } : null;
}).filter(Boolean);

/** What gets built (About): the parts of a platform people meet, each with a screen of real work. */
export const BUILDS = [
  { title: 'Portals & dashboards', text: 'Places for your clients, staff or members to sign in, book, track and manage their work.', frame: { src: `${WORK}/nyalife-hms/02.webp`, alt: 'A screen of the hospital system built for Nyalife, with demonstration data' } },
  { title: 'Websites people act on', text: 'Clear, fast sites that explain what you do and turn visits into conversations.', frame: { src: `${WORK}/gm-coaching/01.webp`, alt: 'The GM Coaching website' } },
  { title: 'Stores & payments', text: 'Selling and ordering online, with M-Pesa, card and Paystack payments built in.', frame: { src: `${WORK}/omnishop-omnispace3d/01.webp`, alt: 'The OmniShop ordering portal' } },
  { title: 'Care after launch', text: 'Hosting, updates and fixes taken care of, so the platform keeps working as you grow.', frame: { src: `${WORK}/south-ring-autos/01.webp`, alt: 'The South Ring Autos website' } },
];

/**
 * A project's pictures, the site's own clean screenshots before any uploaded
 * ones (often a whole browser window, tabs and all): the first is shown large.
 */
export const picturesOf = (project) => {
  const all = [...new Set((Array.isArray(project?.gallery) ? project.gallery : []).filter(Boolean))];
  const own = all.filter((src) => src.startsWith(`${WORK}/`));
  return [...own, ...all.filter((src) => !own.includes(src))];
};

/**
 * The dashboard's stats as a hero's figures: the three first that are short
 * enough for the large type ("Laravel + Next.js" isn't), and "Since 2021 /
 * Years building" as "2021 / the year it started", never two lines.
 */
export const statsOf = (stats) => stats.filter((s) => String(s.value).length <= 10).slice(0, 3).map((s) => {
  const [, year] = String(s.value).match(/^since (\d{4})$/i) || [];
  return year ? { value: year, label: 'the year it started' } : { value: s.value, label: s.label };
});
