/* Naoa, vendors & venues: the directory, a venue's storefront (spaces, rules,
   terms), booking it from the wedding dashboard, the vendor's side (bookings to
   confirm, onboarding), then the money: Naoa reading an invoice, paying a vendor
   by M-Pesa prompt, and pasted M-Pesa messages recorded against the budget.
   About 60 s; phones scroll by real touch drags and scenes play near real speed.
   Also: the eTIMS filter, the capacity check, payment dates on the calendar,
   and what Naoa checked about a vendor.
   Recorded in Naoa's real frontend with demo data (API mocked). Opens on a
   full-bleed venue photo, unlike Naoa's main promo. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { dphone: 115, sfpage: 110, sfterms: 100, bfind: 125, bcap: 115, bform: 130, ccal: 120, docs: 84, pay: 64, paste: 115, vcheck: 125, vhome: 95 };
  const DLG = [.14, .04, .72, .88];
  // [key, seconds, device, eyebrow, line 1, line 2, chapter, crop, chips]  (played at about real speed)
  const S = [
    ['dphone', 4.6, 'phone', 'The directory', 'Venues and vendors,', 'prices up front.', 'Directory', null, ['Issues eTIMS invoices']],
    ['sfpage', 4.4, 'phone', 'A venue’s storefront', 'Every storefront,', 'the whole story.', 'Storefront'],
    ['sfterms', 4.0, 'phone', 'Spaces, rules and terms', 'Read the terms', 'before you book.', 'Terms', null, ['30% to book', 'Music off by 22:00']],
    ['bfind', 5.0, 'laptop', 'In your wedding dashboard', 'Compare them', 'inside your plan.', 'Compare', DLG],
    ['bcap', 4.6, 'laptop', 'Checked as you book', 'Too many guests?', 'Naoa says so.', 'Capacity', [DLG, [.3, .08, .58, .5]], ['Terrace holds at most 80']],
    ['bform', 5.2, 'laptop', 'Booking', 'Book it', 'on their terms.', 'Book', DLG, ['Terms accepted', 'Agreement to both sides']],
    ['ccal', 4.8, 'laptop', 'Payment dates', 'Every balance due,', 'on your calendar.', 'Calendar', [.06, .03, .72, .92]],
    ['docs', 4.2, 'laptop', 'Invoice detection', 'Drop in an invoice.', 'Naoa reads it.', 'Invoices', [[.04, .04, .62, .72], [.3, .03, .62, .7]], ['Vendor matched', 'Deposit found']],
    ['pay', 3.8, 'phone', 'M-Pesa', 'Pay the vendor', 'by M-Pesa prompt.', 'M-Pesa', null, ['Naoa never holds the money']],
    ['paste', 4.6, 'laptop', 'M-Pesa messages', 'Paste your M-Pesa,', 'payments recorded.', 'Messages', [.13, .06, .56, .8]],
    ['vcheck', 5.0, 'phone', 'For vendors and venues', 'Checked by Naoa,', 'paid to your paybill.', 'Vendors', null, ['KRA PIN checked']],
    ['vhome', 3.8, 'laptop', 'Bookings', 'Bookings arrive,', 'confirm in a tap.', 'Confirm', [.22, 0, .56, .92]],
  ];
  let t = 3.2;
  const scenes = S.map(([k, d, device, eyebrow, a, b, name, crop, chips]) => {
    const s = { id: k, src: { seq: `rec_${k}`, n: N[k], ...(device === 'phone' ? { blend: false } : {}) }, device, name, t0: +t.toFixed(2), t1: +(t + d).toFixed(2), eyebrow, lines: [['serif', a], ['script', b]], ...(crop ? { crop } : {}), ...(chips ? { chips } : {}) };
    t += d; return s;
  });
  window.PROMO = {
    title: 'Naoa · Vendors & Venues',
    player: 'focus',
    focus: {
      ink: '#FBF6EE', accent: '#E6BC92', muted: 'rgba(251,246,238,.72)',
      font: '"Cormorant Garamond"', serifWeight: 600, scriptFont: '"Great Vibes"', eyebrowFont: 'Lato',
      wash: 'rgba(32,20,12,.6)', glow: 'rgba(230,188,146,', chipLine: 'rgba(230,188,146,.5)',
    },
    brand: { logo: 'logo_light.png', logoH: 1.6 },
    theme: {
      bg: ['#2C1F16', '#120C08'],
      fontsHref: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Great+Vibes&family=Lato:wght@400;700&display=swap',
      fontLoads: ['600 40px "Cormorant Garamond"', '40px "Great Vibes"', '700 20px Lato'],
      css: { '--accent': '#E6BC92' },
    },
    loop: +(t + 4.8).toFixed(2),
    shots: ['still_cover', ...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n))],
    scenes: [
      { id: 'cover', name: 'Naoa', t0: 0, t1: 3.2, cover: { img: 'still_cover', zoom: [1.02, 1.12], focus: [.42, .5], logo: true }, y: .6, ySquare: .5, scale: 1.12,
        eyebrow: 'Naoa · Vendors & venues', lines: [['serif', 'Find the venue.'], ['script', 'Book it on its terms.']] },
      ...scenes,
      { id: 'outro', name: 'Naoa', t0: +(t + .1).toFixed(2), t1: +(t + 4.6).toFixed(2), pos: 'bottom', chapter: false, lines: [['serif', 'Find your vendors on Naoa'], ['small', 'naoa.okjtech.co.ke']] },
    ],
  };
})();
