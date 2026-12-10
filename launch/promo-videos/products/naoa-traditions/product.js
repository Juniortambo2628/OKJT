/* Naoa, traditions to a plan: the public traditions guide (every community's
   steps, explained), then the automatic part: the planning wizard turns the
   ceremonies a couple picks into events with suggested dates, starter
   invitations in English and Kiswahili, and dated to-dos; suggested tasks fill
   the rest, and everything lands on one calendar. Recorded in Naoa's real
   frontend with demo data (API mocked). Opens on a centred title over a
   Maasai ceremony photo, unlike the vendors video and Naoa's main promo. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { tguide: 90, tkik: 90, tstage: 70, wcer: 52, wdet: 48, wdone: 52, ttasks: 56, tcal: 52 };
  const MAIN = [.13, .04, .72, .9];
  // [key, seconds, device, eyebrow, line 1, line 2, chapter, crop, chips]
  const S = [
    ['tguide', 3.2, 'phone', 'The traditions guide', 'Every community,', 'every step explained.', 'Guide'],
    ['tkik', 3.4, 'phone', 'Kikuyu marriage traditions', 'From the first visit', 'to the final rite.', 'Customs'],
    ['tstage', 3.0, 'phone', 'Plan it with Naoa', 'Read it,', 'then start planning.', 'Start'],
    ['wcer', 3.8, 'laptop', 'Step 1', 'Tick the ceremonies', 'you’ll hold.', 'Choose', MAIN],
    ['wdet', 4.0, 'laptop', 'Automatic', 'Dates suggested,', 'details filled in.', 'Details', MAIN, ['Counted back from the wedding day']],
    ['wdone', 4.4, 'laptop', 'One tap', 'Events, invitations', 'and to-dos, made.', 'Plan', MAIN, ['14 to-dos added', 'Invitations in English & Kiswahili']],
    ['ttasks', 4.0, 'laptop', 'Your to-do list', 'Written for you,', 'dated for you.', 'To-dos', [.06, .04, .76, .92], ['5 suggested tasks added']],
    ['tcal', 4.0, 'laptop', 'One calendar', 'Every ceremony,', 'every deadline.', 'Calendar', [.06, .03, .72, .92]],
  ];
  let t = 3.4;
  const scenes = S.map(([k, d, device, eyebrow, a, b, name, crop, chips]) => {
    const s = { id: k, src: { seq: `rec_${k}`, n: N[k], ...(device === 'phone' ? { blend: false } : {}) }, device, name, t0: +t.toFixed(2), t1: +(t + d).toFixed(2), eyebrow, lines: [['serif', a], ['script', b]], ...(crop ? { crop } : {}), ...(chips ? { chips } : {}) };
    t += d; return s;
  });
  const end = +(t + 4.2).toFixed(2);
  window.PROMO = {
    title: 'Naoa · Traditions to a plan',
    player: 'focus',
    focus: {
      ink: '#FAF4EC', accent: '#E9B45C', muted: 'rgba(250,244,236,.74)',
      font: '"Playfair Display"', serifWeight: 600, scriptFont: '"Allura"', eyebrowFont: 'Lato',
      wash: 'rgba(16,20,12,.62)', glow: 'rgba(233,180,92,', chipLine: 'rgba(233,180,92,.5)',
    },
    brand: { logo: 'logo_light.png', logoH: 1.6 },
    theme: {
      bg: ['#232A1C', '#0B0E08'],
      fontsHref: 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Allura&family=Lato:wght@400;700&display=swap',
      fontLoads: ['600 40px "Playfair Display"', '40px "Allura"', '700 20px Lato'],
      css: { '--accent': '#E9B45C' },
    },
    loop: +(end + .2).toFixed(2),
    shots: ['still_cover', ...Object.entries(N).flatMap(([k, n]) => seqN(`rec_${k}`, n))],
    scenes: [
      { id: 'cover', name: 'Naoa', t0: 0, t1: 3.4, cover: { img: 'still_cover', zoom: [1.14, 1.02], focus: [.5, .4], logo: true, align: 'center' }, y: .7, ySquare: .66, scale: 1.08,
        eyebrow: 'Naoa · Traditions', lines: [['serif', 'Your traditions,'], ['script', 'planned for you.']] },
      ...scenes,
      { id: 'outro', name: 'Naoa', t0: +(t + .1).toFixed(2), t1: end, pos: 'bottom', chapter: false, lines: [['serif', 'Plan your ceremonies on Naoa'], ['small', 'naoa.okjtech.co.ke']] },
    ],
  };
})();
