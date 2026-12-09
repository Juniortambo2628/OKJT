/* OKJT integrations, shown working: screen recordings of the kit's M-Pesa prompt,
   SMS, realtime presence and passkey sign-in inside Naoa and TenaFi (their real
   frontends, demo data). eTIMS is left out until it is finished. Theme from
   okjt-app: near-black, OKJT gold #ebc882, Figtree. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { pay: 64, keys: 48, presence: 52, signin: 44, portal: 46, sms: 48, event: 48 };
  const part = (h, c, k, u, a = 0, b = 1) => h.seq(c, `rec_${k}`, N[k], a + h.clamp(u) * (b - a));
  window.PROMO = {
    title: 'OKJT Integrations',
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
    loop: 45,
    shots: Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n)),
    scenes: [
      { id: 'intro', name: 'OKJT', t0: 0, t1: 2.15, pos: 'bottom', eyebrow: 'OKJT integrations', lines: [['serif', 'Payments and messages,'], ['script', 'working for you.']] },
      { id: 'pay', device: 'phone', name: 'M-Pesa', t0: 2.5, t1: 7.4, eyebrow: 'M-Pesa in Naoa', lines: [['serif', 'Pay a vendor'], ['script', 'from the budget.']] },
      { id: 'paid', device: 'phone', name: 'Confirmed', t0: 7.4, t1: 11.4, eyebrow: 'Confirmed by M-Pesa', lines: [['serif', 'Paid, with'], ['script', 'the M-Pesa code.']] },
      { id: 'keys', device: 'phone', name: 'Own paybill', t0: 11.4, t1: 15.8, eyebrow: 'Their own paybill', lines: [['serif', 'Money goes'], ['script', 'straight to them.']] },
      { id: 'portal', device: 'phone', name: 'Extras', t0: 15.8, t1: 20.5, eyebrow: 'M-Pesa in TenaFi', lines: [['serif', 'Guests pay'], ['script', 'for extras.']] },
      { id: 'event', device: 'phone', name: 'Card', t0: 20.5, t1: 25.2, eyebrow: 'M-Pesa or card', lines: [['serif', 'Cards through'], ['script', 'Paystack.']] },
      { id: 'sms', device: 'laptop', name: 'SMS', t0: 25.2, t1: 30.4, eyebrow: 'SMS', lines: [['serif', 'Texts that reach'], ['script', 'every phone.']], chips: ['Live preview', 'STOP to opt out'] },
      { id: 'presence', device: 'laptop', name: 'Realtime', t0: 30.4, t1: 35.6, eyebrow: 'Realtime dashboards', lines: [['serif', 'See who’s here,'], ['script', 'and what changed.']], chips: ['Who is here', 'New changes'] },
      { id: 'signin', device: 'phone', name: 'Sign-in', t0: 35.6, t1: 40.2, eyebrow: 'Passkeys', lines: [['serif', 'Signed in'], ['script', 'with one tap.']] },
      { id: 'outro', name: 'OKJT', t0: 40.9, t1: 44.75, pos: 'bottom', chapter: false, lines: [['serif', 'Integrate with us'], ['small', 'okjtech.co.ke']] },
    ],
    screens: {
      pay: (c, u, h) => part(h, c, 'pay', u, 0, 40 / 63),
      paid: (c, u, h) => part(h, c, 'pay', u, 40 / 63, 1),
      keys: (c, u, h) => part(h, c, 'keys', u),
      portal: (c, u, h) => part(h, c, 'portal', u),
      event: (c, u, h) => part(h, c, 'event', u),
      sms: (c, u, h) => part(h, c, 'sms', u),
      presence: (c, u, h) => part(h, c, 'presence', u),
      signin: (c, u, h) => part(h, c, 'signin', u),
    },
  };
})();
