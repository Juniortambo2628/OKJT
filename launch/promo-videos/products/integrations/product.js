/* OKJT integrations, shown working across the projects built on the kit: screen
   recordings from Wisdom Nursery (M-Pesa, quotes, invoices, SMS/WhatsApp/email
   alerts), TenaFi (guest orders, SMS campaigns, guest WiFi), Najenga (WhatsApp,
   Claude photo checks and weekly reports, the 3D build) and Naoa (Claude reading
   invoices, presence, version history, roles, passkeys). Real frontends, demo
   data. eTIMS is left out until it is finished. Theme from okjt-app: near-black,
   OKJT gold #ebc882, Figtree. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { wnpay: 72, portal: 46, wnsend: 60, sms: 48, docs: 84, njphoto: 60, nj3d: 90, presence: 52, history: 64, share: 64, wifi: 56, signin: 44 };
  const STILLS = ['still_invoice', 'still_log', 'still_wa', 'still_report'];
  const part = (h, c, k, u, a = 0, b = 1) => h.seq(c, `rec_${k}`, N[k], a + h.clamp(u) * (b - a));
  window.PROMO = {
    title: 'OKJT Integrations',
    player: 'focus', // focus.html: blurred recording behind, the key part in focus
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
    loop: 67,
    shots: [...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n)), ...STILLS],
    scenes: [
      { id: 'intro', name: 'OKJT', t0: 0, t1: 2.4, pos: 'bottom', eyebrow: 'OKJT integrations', lines: [['serif', 'Payments, messages, AI,'], ['script', 'built in.']] },
      // Payments
      { id: 'wnpay', src: { seq: 'rec_wnpay', n: 72 }, device: 'phone', name: 'M-Pesa', t0: 2.6, t1: 7.6, eyebrow: 'M-Pesa · Wisdom Nursery', lines: [['serif', 'Customers pay'], ['script', 'by M-Pesa.']] },
      { id: 'portal', src: { seq: 'rec_portal', n: 46 }, device: 'phone', name: 'Orders', t0: 7.6, t1: 11.4, eyebrow: 'M-Pesa · TenaFi', lines: [['serif', 'Guests order extras,'], ['script', 'paid on the spot.']] },
      // Quotes and invoices
      { id: 'wnsend', src: { seq: 'rec_wnsend', n: 60, a: .12 }, crop: [[.2, .05, .56, .9], [.44, 0, .56, .9]], device: 'laptop', name: 'Quotes', t0: 11.4, t1: 15.6, eyebrow: 'Quotes · Wisdom Nursery', lines: [['serif', 'Price a quote,'], ['script', 'send it in a click.']], chips: ['Quote PDF', 'Pay link by SMS'] },
      { id: 'invoice', src: { still: 'still_invoice', zoom: 1.12 }, crop: [.2, .015, .6, .97], device: 'laptop', name: 'Invoices', t0: 15.6, t1: 18.4, eyebrow: 'Invoices', lines: [['serif', 'Paid? The invoice'], ['script', 'issues itself.']], chips: ['M-Pesa code on it'] },
      // Messaging
      { id: 'log', src: { still: 'still_log', zoom: 1.06 }, device: 'laptop', name: 'Alerts', t0: 18.4, t1: 21.4, eyebrow: 'Messaging · Wisdom Nursery', lines: [['serif', 'Every step sends'], ['script', 'the right alert.']], chips: ['SMS', 'WhatsApp', 'Email'] },
      { id: 'sms', src: { seq: 'rec_sms', n: 48 }, crop: [[0, .1, .5, .9], [.48, .1, .5, .9]], device: 'laptop', name: 'SMS', t0: 21.4, t1: 25.2, eyebrow: 'Campaigns · TenaFi', lines: [['serif', 'Texts that reach'], ['script', 'every phone.']], chips: ['Live preview', 'STOP to opt out'] },
      { id: 'wa', src: { still: 'still_wa', zoom: 1.06 }, device: 'laptop', name: 'WhatsApp', t0: 25.2, t1: 28, eyebrow: 'WhatsApp · Najenga', lines: [['serif', 'Updates filed'], ['script', 'from WhatsApp.']] },
      // AI
      { id: 'docs', src: { seq: 'rec_docs', n: 84 }, crop: [.3, .03, .62, .7], device: 'laptop', name: 'AI', t0: 28, t1: 33.6, eyebrow: 'AI · Naoa', lines: [['serif', 'Reads the invoice.'], ['script', 'You check it.']], chips: ['Nothing added until you confirm'] },
      { id: 'njphoto', src: { seq: 'rec_njphoto', n: 60 }, crop: [0, .06, .56, .6], device: 'laptop', name: 'Photo check', t0: 33.6, t1: 37.4, eyebrow: 'AI · Najenga', lines: [['serif', 'Claude checks'], ['script', 'the site photo.']], chips: ['A person still signs off'] },
      { id: 'report', src: { still: 'still_report', zoom: 1.06 }, device: 'laptop', name: 'Reports', t0: 37.4, t1: 40, eyebrow: 'AI · Najenga', lines: [['serif', 'The week,'], ['script', 'written up for you.']] },
      // 3D
      { id: 'nj3d', src: { seq: 'rec_nj3d', n: 90 }, crop: [0, .2, .62, .75], device: 'laptop', name: '3D', t0: 40, t1: 45.6, eyebrow: '3D · Najenga', lines: [['serif', 'Watch the build'], ['script', 'rise, day by day.']] },
      // Collaboration
      { id: 'presence', src: { seq: 'rec_presence', n: 52 }, crop: [0, 0, .62, .75], device: 'laptop', name: 'Realtime', t0: 45.6, t1: 48.8, eyebrow: 'Collaboration · Naoa', lines: [['serif', 'See who’s here,'], ['script', 'live.']], chips: ['Who is here', 'New changes'] },
      { id: 'history', src: { seq: 'rec_history', n: 64 }, crop: [[.3, .1, .62, .85], [.55, 0, .45, 1]], device: 'laptop', name: 'History', t0: 48.8, t1: 53, eyebrow: 'Version history', lines: [['serif', 'Undo any change,'], ['script', 'by anyone.']] },
      { id: 'share', src: { seq: 'rec_share', n: 64 }, crop: [.26, 0, .48, 1], device: 'laptop', name: 'Roles', t0: 53, t1: 56, eyebrow: 'Roles', lines: [['serif', 'Invite people with'], ['script', 'the right access.']], chips: ['Owner', 'Editor', 'Viewer'] },
      // WiFi and sign-in
      { id: 'wifi', src: { seq: 'rec_wifi', n: 56 }, device: 'phone', name: 'WiFi', t0: 56, t1: 60, eyebrow: 'Guest WiFi · TenaFi', lines: [['serif', 'Online in seconds,'], ['script', 'with consent.']] },
      { id: 'signin', src: { seq: 'rec_signin', n: 44 }, device: 'phone', name: 'Sign-in', t0: 60, t1: 63.2, eyebrow: 'Passkeys', lines: [['serif', 'Signed in'], ['script', 'with one tap.']] },
      { id: 'outro', name: 'OKJT', t0: 63.8, t1: 66.75, pos: 'bottom', chapter: false, lines: [['serif', 'Integrate with us'], ['small', 'okjtech.co.ke']] },
    ],
    screens: {
      wnpay: (c, u, h) => part(h, c, 'wnpay', u),
      portal: (c, u, h) => part(h, c, 'portal', u),
      wnsend: (c, u, h) => part(h, c, 'wnsend', u, .12, 1),
      invoice: (c, u, h) => h.pan(c, 'still_invoice', u, 1.1),
      log: (c, u, h) => h.pan(c, 'still_log', u, 1.08),
      sms: (c, u, h) => part(h, c, 'sms', u),
      wa: (c, u, h) => h.pan(c, 'still_wa', u, 1.08),
      docs: (c, u, h) => part(h, c, 'docs', u),
      njphoto: (c, u, h) => part(h, c, 'njphoto', u),
      report: (c, u, h) => h.pan(c, 'still_report', u, 1.08),
      nj3d: (c, u, h) => part(h, c, 'nj3d', u),
      presence: (c, u, h) => part(h, c, 'presence', u),
      history: (c, u, h) => part(h, c, 'history', u),
      share: (c, u, h) => part(h, c, 'share', u),
      wifi: (c, u, h) => part(h, c, 'wifi', u),
      signin: (c, u, h) => part(h, c, 'signin', u),
    },
  };
})();
