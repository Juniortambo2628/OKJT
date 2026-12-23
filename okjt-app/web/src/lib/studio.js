const WORK = '/assets/images/work';

/** The proof under the headline: figures already on the case studies, for work the studio did. */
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
