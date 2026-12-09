/* Tibu: one patient moving through a facility's desks, recorded in the real Tibu
   dashboard (local copy, demo data): reception queues her, the nurse records vitals,
   the doctor orders a test, the lab enters results, the doctor verifies them, the
   pharmacist dispenses, and with the patient's SMS code the doctor reads her record
   from another Tibu hospital. Focus style. Theme from Tibu's okjt.config.js:
   accent #D6074F, soft #FF0C64, Source Sans 3. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { queue: 52, vitals: 68, doctor: 66, lab: 68, verify: 50, pharmacy: 46, consent: 56, kitui: 24 };
  const part = (h, c, k, u) => h.seq(c, `rec_${k}`, N[k], h.clamp(u));
  window.PROMO = {
    title: 'Tibu Promo',
    player: 'focus',
    focus: { ink: '#FFFFFF', accent: '#FF4D88', font: '"Source Sans 3"', wash: 'rgba(22,9,15,.6)' },
    brand: { logo: 'logo.png', logoH: 1.3 },
    theme: {
      bg: ['#24101A', '#0B0508'],
      glow: ['#FF0C64', '#7a0632'], glowAmt: .09,
      pattern: 'waves', patternColor: '#FF0C64', patternAmt: .06,
      dust: '#FF8AB2', dustAmt: .7, dustAdditive: true,
      metal: 0x3a3436, rim: '#ff9cc0',
      screenBg: '#FFFFFF',
      shadow: 'rgba(0,0,0,.6)', vignette: .12,
      tapColor: 'rgba(214,7,79,A)',
      fontsHref: 'https://fonts.googleapis.com/css2?family=Source+Sans+3:ital,wght@0,400;0,600;0,700;0,800;1,700&display=swap',
      fontLoads: ['800 40px "Source Sans 3"', '600 40px "Source Sans 3"', '400 20px "Source Sans 3"'],
      css: {
        '--frame': '#000', '--bg': '#160A10', '--ink': '#FFFFFF', '--accent': '#FF4D88', '--eyebrow': '#FF4D88', '--muted': '#B3A3AA',
        '--font-display': "'Source Sans 3', system-ui, sans-serif", '--font-accent': "'Source Sans 3', system-ui, sans-serif", '--font-body': "'Source Sans 3', system-ui, sans-serif",
        '--accent-style': 'normal', '--accent-weight': '800', '--accent-size': '9.4cqw', '--display-weight': '700', '--display-size': '8.6cqw',
        '--chip-bg': 'rgba(255,255,255,.08)', '--chip-line': 'rgba(255,12,100,.4)', '--track': 'rgba(255,255,255,.18)',
      },
    },
    loop: 45,
    shots: [...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n)), 'hero_d'],
    scenes: [
      { id: 'intro', name: 'Tibu', t0: 0, t1: 2.4, pos: 'bottom', eyebrow: 'Hospital management', lines: [['serif', 'One patient,'], ['script', 'every desk connected.']] },
      { id: 'queue', src: { seq: 'rec_queue', n: 52 }, crop: [.2, .19, .48, .3], device: 'laptop', name: 'Reception', t0: 2.6, t1: 6.2, eyebrow: 'Reception', lines: [['serif', 'Checked in,'], ['script', 'numbered in order.']] },
      { id: 'vitals', src: { seq: 'rec_vitals', n: 68 }, crop: [[.18, .08, .52, .45], [.2, .25, .46, .5]], device: 'laptop', name: 'Triage', t0: 6.2, t1: 10.8, eyebrow: 'Triage · Nurse', lines: [['serif', 'Vitals taken once,'], ['script', 'seen by everyone.']] },
      { id: 'doctor', src: { seq: 'rec_doctor', n: 66 }, crop: [.19, .12, .45, .55], device: 'laptop', name: 'Doctor', t0: 10.8, t1: 15.4, eyebrow: 'Doctor', lines: [['serif', 'A lab test'], ['script', 'ordered in seconds.']], chips: ['The lab is notified'] },
      { id: 'lab', src: { seq: 'rec_lab', n: 68 }, crop: [.46, .06, .52, .6], device: 'laptop', name: 'Laboratory', t0: 15.4, t1: 20, eyebrow: 'Laboratory', lines: [['serif', 'Results go straight'], ['script', 'back to the doctor.']] },
      { id: 'verify', src: { seq: 'rec_verify', n: 50 }, crop: [.2, .05, .6, .7], device: 'laptop', name: 'Verified', t0: 20, t1: 23.6, eyebrow: 'Doctor', lines: [['serif', 'Checked, verified,'], ['script', 'prescribed.']] },
      { id: 'pharmacy', src: { seq: 'rec_pharmacy', n: 46 }, crop: [.19, .07, .55, .45], device: 'laptop', name: 'Pharmacy', t0: 23.6, t1: 27, eyebrow: 'Pharmacy', lines: [['serif', 'Dispensed from'], ['script', 'the same record.']] },
      { id: 'consent', src: { seq: 'rec_consent', n: 56 }, crop: [.19, .08, .6, .4], device: 'laptop', name: 'Consent', t0: 27, t1: 32.4, eyebrow: 'Records from other hospitals', lines: [['serif', 'The patient’s SMS code'], ['script', 'opens her history.']], chips: ['Consent first', 'Read-only', 'Ends in 24 h'] },
      { id: 'kitui', src: { seq: 'rec_kitui', n: 24 }, crop: [[.19, .19, .5, .45], [.19, .25, .38, .33]], device: 'laptop', name: 'Shared record', t0: 32.4, t1: 36, eyebrow: 'From Kitui County Referral', lines: [['serif', 'The allergy is known'], ['script', 'before prescribing.']] },
      { id: 'site', src: { still: 'hero_d', zoom: 1.06 }, device: 'laptop', name: 'Every facility', t0: 36, t1: 39.6, eyebrow: 'For every facility', lines: [['serif', 'Dispensary to'], ['script', 'referral hospital.']], chips: ['Records', 'Lab', 'Pharmacy', 'Billing'] },
      { id: 'outro', name: 'Tibu', t0: 40.2, t1: 44.75, pos: 'bottom', chapter: false, lines: [['serif', 'Get started with Tibu'], ['small', 'tibu.okjtech.co.ke']] },
    ],
    screens: {
      queue: (c, u, h) => part(h, c, 'queue', u),
      vitals: (c, u, h) => part(h, c, 'vitals', u),
      doctor: (c, u, h) => part(h, c, 'doctor', u),
      lab: (c, u, h) => part(h, c, 'lab', u),
      verify: (c, u, h) => part(h, c, 'verify', u),
      pharmacy: (c, u, h) => part(h, c, 'pharmacy', u),
      consent: (c, u, h) => part(h, c, 'consent', u),
      kitui: (c, u, h) => part(h, c, 'kitui', u),
      site: (c, u, h) => h.pan(c, 'hero_d', u, 1.08),
    },
  };
})();
