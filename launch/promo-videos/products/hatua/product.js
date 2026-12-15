/* Hatua: the hackathon platform built from the GenAlpha Hackathon (gen-alpha-hackathon, claude/hatua-* branches).
   About 60 s: the product site, setting up an event from a template, the challenge and its tracks, white-label
   branding, a school consenting for its students, check-in at the door, the team draw, the run of show, the
   mentor's team workspace, the live wall and judging on a phone. Ends on "coming soon" while plans and payments
   are settled, so no prices are shown.
   Recorded in the real app (HATUA_INSTALL=hatua, scripts/e2e-server.sh) with its sample data; the sample event
   renamed "Nairobi Schools Hackathon". Phones scroll by real touch drags; scenes play at about 1.3x.
   Logos: the owner's design (Hatua-Logo-1/2, 15 Dec): the teal tile on the photo, white and black on the teal ending.
   Opens on a full-bleed photo of a team with coloured cards, unlike the product page's hall. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { site: 125, newevent: 130, challenge: 125, branding: 125, school: 130, checkin: 115, teams: 130, live: 110, mentor: 120, wall: 115, judge: 125 };
  const FORM = [.19, .03, .62, .8];
  // [key, seconds, device, eyebrow, line 1, line 2, chapter, crop, chips]
  const S = [
    ['site', 5.0, 'laptop', 'Meet Hatua', 'One platform,', 'every step.', 'Hatua'],
    ['newevent', 5.2, 'laptop', 'Set it up', 'Start from a template,', 'ready in an afternoon.', 'Set up', FORM],
    ['challenge', 5.0, 'laptop', 'Your challenge', 'Your question,', 'your tracks.', 'Challenge', FORM],
    ['branding', 5.0, 'laptop', 'White label', 'Your name,', 'your colours.', 'Branding', [.19, .06, .64, .62], ['Every page changes with it']],
    ['school', 5.2, 'phone', 'Sign-up and consent', 'A school consents', 'for the whole class.', 'Consent', null, ['Parent, school or self']],
    ['checkin', 4.6, 'laptop', 'At the door', 'Through the door', 'in seconds.', 'Check-in', [.19, .02, .62, .62], ['People per minute, live']],
    ['teams', 5.2, 'laptop', 'Teams', 'Draw the teams', 'in one tap.', 'Teams', [.18, 0, .82, .96], ['Keep school groups together']],
    ['live', 4.4, 'laptop', 'Run of show', 'One clock,', 'on every screen.', 'Run of show', [.19, 0, .62, 1]],
    ['mentor', 4.8, 'phone', 'Mentors', 'One thing at a time,', 'on their phone.', 'Mentors', null, ['Codes, never names']],
    ['wall', 4.6, 'laptop', 'The live wall', 'The whole room,', 'on the big screen.', 'Wall'],
    ['judge', 5.0, 'phone', 'Judging', 'Judges score', 'on their phones.', 'Judging'],
  ];
  let t = 3.4;
  const scenes = S.map(([k, d, device, eyebrow, a, b, name, crop, chips]) => {
    const s = { id: k, src: { seq: `rec_${k}`, n: N[k], ...(device === 'phone' ? { blend: false } : {}) }, device, name, t0: +t.toFixed(2), t1: +(t + d).toFixed(2), eyebrow, lines: [['serif', a], ['script', b]], ...(crop ? { crop } : {}), ...(chips ? { chips } : {}) };
    t += d; return s;
  });
  window.PROMO = {
    title: 'Hatua',
    player: 'focus',
    focus: {
      ink: '#F2FAF8', accent: '#5CD6C4', muted: 'rgba(242,250,248,.72)',
      font: 'Ubuntu', serifWeight: 500, eyebrowFont: '"IBM Plex Sans"',
      wash: 'rgba(6,24,22,.62)', coverLogo: 'logo_light.png', glow: 'rgba(92,214,196,', chipLine: 'rgba(92,214,196,.5)',
    },
    brand: { logo: 'logo_onteal.png', logoH: 1.6 },
    theme: {
      bg: ['#0F766E', '#0A4A45'],
      fontsHref: 'https://fonts.googleapis.com/css2?family=Ubuntu:wght@500;700&family=IBM+Plex+Sans:wght@600&display=swap',
      fontLoads: ['500 40px Ubuntu', '700 40px Ubuntu', '600 20px "IBM Plex Sans"'],
      css: { '--accent': '#5CD6C4' },
    },
    loop: +(t + 5.2).toFixed(2),
    shots: ['still_cover', ...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n))],
    scenes: [
      { id: 'cover', name: 'Hatua', t0: 0, t1: 3.4, cover: { img: 'still_cover', zoom: [1.04, 1.14], focus: [.5, .42], logo: true }, y: .68, ySquare: .62, scale: 1.08,
        eyebrow: 'Hatua kwa hatua · step by step', lines: [['serif', 'From sign-up'], ['script', 'to stage.']] },
      ...scenes,
      { id: 'outro', name: 'Hatua', t0: +(t + .1).toFixed(2), t1: +(t + 5).toFixed(2), pos: 'bottom', chapter: false, scale: 1.35,
        eyebrow: 'Every step of your hackathon', lines: [['serif', 'Coming soon.'], ['small', 'by OKJTech']] },
    ],
  };
})();
