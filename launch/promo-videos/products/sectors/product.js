/* OKJTech Studio by sector: the live sites showcased at okjtech.co.ke/projects,
   recorded in a browser scrolling from each one's homepage, grouped as the
   studio groups them (health, legal & policy, construction & engineering, events
   & hospitality, commerce, nonprofits & education, automotive, professional
   services). Lines follow each project's own description on the studio. Theme
   from okjt-app: near-black, OKJT gold #ebc882, Figtree. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = 40;
  // [key, device, eyebrow, line 1, line 2, chapter, crop]
  const SITES = [
    ['tibu', 'laptop', 'Health · Tibu', 'Every facility,', 'one connected system.', 'Health', [.17, 0, .66, .85]],
    ['nyalife', 'phone', 'Health · Nyalife Women’s Clinic', 'Care, booked', 'from a phone.', 'Clinic'],
    ['lh', 'laptop', 'Legal & policy · Lawyers Hub', 'Africa’s digital', 'policy conversation.', 'Policy', [.08, 0, .66, .85]],
    ['dg', 'phone', 'Legal · Dickson, Gitonga Advocates', 'A private space', 'for every client.', 'Legal'],
    ['najenga', 'laptop', 'Construction · Najenga', 'Every build,', 'one shared truth.', 'Construction', [.17, 0, .66, .85]],
    ['tamcon', 'laptop', 'Engineering · TAMCON', 'A portfolio the firm', 'keeps current.', 'Engineering', [0, .05, .66, .85]],
    ['naoa', 'phone', 'Weddings · Naoa', 'Weddings, planned', 'around tradition.', 'Weddings'],
    ['altf', 'laptop', 'Events · Africa Law Tech Festival', 'Tickets, live updates,', 'the venue map.', 'Events', [0, 0, .66, .85]],
    ['tfe', 'phone', 'Sports travel · The Football Experience', 'The whole trip', 'to the match.', 'Travel'],
    ['kuba', 'laptop', 'Marketplace · Kuba', 'Find, book, chat', 'and pay a pro.', 'Marketplace', [0, .02, .66, .85]],
    ['wisdom', 'phone', 'Agri-commerce · Wisdom Capital', 'Farmers order', 'from their phones.', 'Commerce'],
    ['hucaa', 'laptop', 'Alumni · HUCAA', 'Graduates reconnect', 'and give back.', 'Alumni', [0, .03, .66, .85]],
    ['gkf', 'phone', 'Education · The Good Kenyan Foundation', 'From school', 'to dignified work.', 'Education'],
    ['sra', 'laptop', 'Automotive · South Ring Autos', 'Book the service,', 'follow the repair.', 'Automotive', [0, .03, .66, .85]],
    ['nissi', 'phone', 'Advisory · Nissi Insights', 'Market intelligence,', 'published.', 'Advisory'],
    ['studio', 'laptop', 'okjtech.co.ke/projects', 'Every sector,', 'built end to end.', 'Studio', [.17, 0, .66, .85]],
  ];
  const T0 = 2.4, D = 2.6;
  window.PROMO = {
    title: 'OKJTech Studio by Sector',
    player: 'focus',
    focus: { ink: '#FFFFFF', accent: '#ebc882' },
    brand: { logo: 'logo.png', logoH: 1.6 },
    theme: {
      bg: ['#1C1712', '#0A0806'],
      glow: ['#ebc882', '#6b5530'], glowAmt: .09,
      pattern: 'waves', patternColor: '#ebc882', patternAmt: .06,
      dust: '#ebc882', dustAmt: .8, dustAdditive: true,
      metal: 0x3a3632, rim: '#f3d9a0',
      screenBg: '#0E0B08',
      shadow: 'rgba(0,0,0,.6)', vignette: .12,
      tapColor: 'rgba(201,164,92,A)',
      fontsHref: 'https://fonts.googleapis.com/css2?family=Figtree:ital,wght@0,400;0,600;0,700;0,800;1,800&display=swap',
      fontLoads: ['800 40px Figtree', '600 40px Figtree', '400 20px Figtree'],
      css: {
        '--frame': '#000', '--bg': '#120E0A', '--ink': '#FFFFFF', '--accent': '#ebc882', '--eyebrow': '#ebc882', '--muted': '#A8A095',
        '--font-display': "'Figtree', system-ui, sans-serif", '--font-accent': "'Figtree', system-ui, sans-serif", '--font-body': "'Figtree', system-ui, sans-serif",
        '--accent-style': 'normal', '--accent-weight': '800', '--accent-size': '9.4cqw', '--display-weight': '700', '--display-size': '8.4cqw',
        '--chip-bg': 'rgba(255,255,255,.08)', '--chip-line': 'rgba(235,200,130,.35)', '--track': 'rgba(255,255,255,.18)',
      },
    },
    loop: 48,
    shots: SITES.flatMap(([k]) => seqN(`rec_${k}`, N)),
    scenes: [
      { id: 'intro', name: 'OKJTech', t0: 0, t1: 2.3, pos: 'bottom', eyebrow: 'OKJTech Studio', lines: [['serif', 'Real platforms,'], ['script', 'for every sector.']] },
      ...SITES.map(([k, device, eyebrow, a, b, name, crop], i) => ({
        id: k, src: { seq: `rec_${k}`, n: N }, device, name, t0: +(T0 + i * D).toFixed(2), t1: +(T0 + (i + 1) * D).toFixed(2), eyebrow,
        lines: [['serif', a], ['script', b]], ...(crop ? { crop } : {}),
      })),
      { id: 'outro', name: 'OKJTech', t0: 44.2, t1: 47.6, pos: 'bottom', chapter: false, lines: [['serif', 'Build yours with us'], ['small', 'okjtech.co.ke']] },
    ],
    screens: Object.fromEntries(SITES.map(([k]) => [k, (c, u, h) => h.seq(c, `rec_${k}`, N, h.clamp(u))])),
  };
})();
