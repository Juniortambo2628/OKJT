/* Naoa, traditions to a plan (about 60 s): the public traditions guide on a
   laptop, a community's steps on a phone, another community's page; then the
   automatic part: the planning wizard turns the ceremonies a couple keeps into
   events with suggested dates, starter invitations in English and Kiswahili,
   and dated to-dos; to-dos ticked off, suggested tasks, one calendar. Phones
   scroll by real touch drags; every scene plays at about real speed. Recorded in Naoa's real
   frontend with demo data (API mocked). Opens on a centred title over a
   Maasai ceremony photo, unlike the vendors video and Naoa's main promo. */
(function () {
  const seqN = (p, n) => Array.from({ length: n }, (_, i) => `${p}_${String(i).padStart(2, '0')}`);
  const N = { tdesk: 120, tsteps: 125, tother: 130, wcom: 100, wdrop: 85, wdet: 110, wrev: 75, wdone: 105, ttick: 120, ttasks: 125, tcal: 135 };
  const MAIN = [.13, .04, .72, .9];
  // [key, seconds, device, eyebrow, line 1, line 2, chapter, crop, chips]  (recorded at real speed, played at about 1×)
  const S = [
    ['tdesk', 4.8, 'laptop', 'The traditions guide', 'Twenty communities,', 'in plain words.', 'Guide', [[0, 0, .86, .86], [0, .04, .64, .66]]],
    ['tsteps', 5.0, 'phone', 'Kikuyu, step by step', 'Every step,', 'and what it means.', 'Steps'],
    ['tother', 5.2, 'laptop', 'Two families, two traditions', 'Read your partner’s', 'side too.', 'Communities', [.04, .02, .84, .86]],
    ['wcom', 4.0, 'laptop', 'Plan it with Naoa', 'Pick your community.', 'Naoa does the rest.', 'Choose', MAIN],
    ['wdrop', 3.4, 'laptop', 'Your ceremonies', 'Keep only the ones', 'you’ll hold.', 'Ceremonies', MAIN],
    ['wdet', 4.4, 'laptop', 'Automatic', 'Dates suggested,', 'details filled in.', 'Details', MAIN, ['Counted back from the wedding day']],
    ['wrev', 3.0, 'laptop', 'Invitations', 'Drafted in English', 'and Kiswahili.', 'Review', [.17, .05, .64, .7]],
    ['wdone', 4.2, 'laptop', 'One tap', 'Events and to-dos,', 'made for you.', 'Plan', MAIN, ['4 ceremonies planned', '12 to-dos added']],
    ['ttick', 4.8, 'phone', 'Your to-do list', 'Tick them off', 'as you go.', 'To-dos'],
    ['ttasks', 5.0, 'laptop', 'Suggested tasks', 'Missed something?', 'Naoa suggests it.', 'Suggested', [.06, .04, .76, .92], ['5 suggested tasks added']],
    ['tcal', 5.4, 'laptop', 'One calendar', 'Every ceremony,', 'every deadline.', 'Calendar', [.06, .03, .72, .92]],
  ];
  let t = 3.6;
  const scenes = S.map(([k, d, device, eyebrow, a, b, name, crop, chips]) => {
    const s = { id: k, src: { seq: `rec_${k}`, n: N[k], ...(device === 'phone' ? { blend: false } : {}) }, device, name, t0: +t.toFixed(2), t1: +(t + d).toFixed(2), eyebrow, lines: [['serif', a], ['script', b]], ...(crop ? { crop } : {}), ...(chips ? { chips } : {}) };
    t += d; return s;
  });
  const end = +(t + 4.6).toFixed(2);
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
      { id: 'cover', name: 'Naoa', t0: 0, t1: 3.6, cover: { img: 'still_cover', zoom: [1.14, 1.02], focus: [.5, .4], logo: true, align: 'center' }, y: .7, ySquare: .66, scale: 1.08,
        eyebrow: 'Naoa · Traditions', lines: [['serif', 'Your traditions,'], ['script', 'planned for you.']] },
      ...scenes,
      { id: 'outro', name: 'Naoa', t0: +(t + .1).toFixed(2), t1: end, pos: 'bottom', chapter: false, lines: [['serif', 'Plan your ceremonies on Naoa'], ['small', 'naoa.okjtech.co.ke']] },
    ],
  };
})();
