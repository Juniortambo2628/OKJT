/* Naoa, vendors & venues: the directory, a venue's storefront (spaces, rules,
   terms), booking it from the wedding dashboard, the vendor's side (bookings to
   confirm, onboarding), then the money: Naoa reading an invoice, paying a vendor
   by M-Pesa prompt, and pasted M-Pesa messages recorded against the budget.
   Recorded in Naoa's real frontend with demo data (API mocked). Opens on a
   full-bleed venue photo, unlike Naoa's main promo. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { dir: 44, sfpage: 44, sfterms: 52, bfind: 48, bform: 60, vhome: 48, vstep: 48, docs: 84, pay: 64, paste: 52 };
  // [key, seconds, device, eyebrow, line 1, line 2, chapter, crop, chips]
  const S = [
    ['dir', 3.2, 'laptop', 'The directory', 'Venues and vendors,', 'prices up front.', 'Directory', [0, 0, .7, .9]],
    ['sfpage', 3.4, 'phone', 'A venue’s storefront', 'Every storefront,', 'the whole story.', 'Storefront'],
    ['sfterms', 3.6, 'phone', 'Spaces, rules and terms', 'Read the terms', 'before you book.', 'Terms', null, ['30% to book', 'Music off by 22:00']],
    ['bfind', 3.4, 'laptop', 'In your wedding dashboard', 'Compare them', 'inside your plan.', 'Compare', [.14, .04, .72, .88]],
    ['bform', 4.2, 'laptop', 'Booking', 'Book it', 'on their terms.', 'Book', [.14, .04, .72, .88], ['Terms accepted', 'Agreement to both sides']],
    ['vhome', 3.6, 'laptop', 'For vendors and venues', 'Bookings arrive,', 'confirm in a tap.', 'Vendors', [.22, 0, .56, .92]],
    ['vstep', 3.0, 'phone', 'Vendor onboarding', 'Set your terms', 'once.', 'Onboarding'],
    ['docs', 4.2, 'laptop', 'Invoice detection', 'Drop in an invoice.', 'Naoa reads it.', 'Invoices', [[.04, .04, .62, .72], [.3, .03, .62, .7]], ['Vendor matched', 'Deposit found']],
    ['pay', 3.8, 'phone', 'M-Pesa', 'Pay the vendor', 'by M-Pesa prompt.', 'M-Pesa', null, ['Naoa never holds the money']],
    ['paste', 3.6, 'laptop', 'M-Pesa messages', 'Paste your M-Pesa,', 'payments recorded.', 'Messages', [.13, .06, .56, .8]],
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
    loop: 42.4,
    shots: ['still_cover', ...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n))],
    scenes: [
      { id: 'cover', name: 'Naoa', t0: 0, t1: 3.2, cover: { img: 'still_cover', zoom: [1.02, 1.12], focus: [.42, .5], logo: true }, y: .6, ySquare: .5, scale: 1.12,
        eyebrow: 'Naoa · Vendors & venues', lines: [['serif', 'Find the venue.'], ['script', 'Book it on its terms.']] },
      ...scenes,
      { id: 'outro', name: 'Naoa', t0: +(t + .1).toFixed(2), t1: 42.2, pos: 'bottom', chapter: false, lines: [['serif', 'Find your vendors on Naoa'], ['small', 'naoa.okjtech.co.ke']] },
    ],
  };
})();
