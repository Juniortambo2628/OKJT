import { chromium, open, BASE, sleep, recorder, writeSeq, glide, click, wheel, swipe, tap, type } from './lib.mjs';
import { writeFileSync, mkdirSync } from 'fs';
const OUT = 'raw';
mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const go = async (p, path) => { await p.goto(BASE + path, { waitUntil: 'networkidle' }); await sleep(500); };
const F = {
  async site() { const { p } = await open(b, null, 'laptop'); await go(p, '/'); await p.mouse.move(900, 700);
    const r = await recorder(p, 'laptop'); await sleep(900); r.mark('a'); await p.mouse.move(760, 560, { steps: 30 }); await sleep(300);
    await wheel(p, 1500, 2200); await sleep(500); await wheel(p, 1000, 1500); await sleep(900); r.mark('z'); await r.stop(); return r; },
  async newevent() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/events/new'); await p.mouse.move(900, 300);
    const r = await recorder(p, 'laptop'); await sleep(700); r.mark('a');
    await click(p, p.getByText('Template: School innovation day')); await sleep(600);
    await wheel(p, 520, 900); await sleep(300);
    await click(p, p.locator('#name')); await p.keyboard.press('Control+a'); await p.keyboard.type('Innovation Day 2027', { delay: 70 }); await sleep(500);
    await wheel(p, 300, 700); await sleep(800); r.mark('z'); await r.stop(); return r; },
  async challenge() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/event/challenge'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(600); r.mark('a');
    await wheel(p, 260, 600); await click(p, p.getByRole('button', { name: /Add a track/ })); await sleep(700); r.mark('added');
    const names = p.getByLabel(/^Name$/); const n = await names.count(); const last = names.nth(n - 1);
    await last.scrollIntoViewIfNeeded(); await sleep(300);
    await click(p, last); await p.keyboard.press('Control+a'); await p.keyboard.type('Clean water for every school', { delay: 60 }); await sleep(300);
    const qs = p.getByLabel(/question teams answer/i); const q = qs.nth((await qs.count()) - 1);
    await click(p, q); await p.keyboard.type('How could your school save and share water?', { delay: 45 }); await sleep(900); r.mark('z'); await r.stop(); return r; },
  async branding() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/branding'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(600); r.mark('a');
    await click(p, p.locator('#name')); await p.keyboard.press('Control+a'); await p.keyboard.type('St Mary’s School', { delay: 60 }); await sleep(400);
    await click(p, p.locator('#accent')); await p.keyboard.type('#B91C1C', { delay: 90 }); await sleep(800); r.mark('acc');
    await click(p, p.locator('#ink')); await p.keyboard.type('#3B0A0A', { delay: 90 }); await sleep(1200);
    r.mark('z'); await r.stop(); return r; },
  async school() { const { p } = await open(b, null, 'phone'); await go(p, '/school');
    const r = await recorder(p, 'phone'); await sleep(900); r.mark('a'); await swipe(p, 330, 340); await sleep(900);
    await tap(p, p.getByLabel(/^School/).first()); await sleep(250); await p.keyboard.type('Sample High School', { delay: 55 }); await sleep(300);
    await swipe(p, 520, 340, 200, 700); await sleep(1000); await swipe(p, 360, 340, 200, 700); await sleep(1000); r.mark('z'); await r.stop(); return r; },
  async checkin() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/check-in'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(600); r.mark('a');
    const input = p.locator('input').first();
    for (const code of ['T-0001', 'T-0002', 'T-0004']) { await click(p, input, 16); await p.keyboard.type(code, { delay: 70 }); await sleep(200); await click(p, p.getByRole('button', { name: /^Check in$/i }).last(), 16); await sleep(1100); }
    await sleep(600); r.mark('z'); await r.stop(); return r; },
  async teams() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/teams'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(600); r.mark('a');
    await click(p, p.getByRole('button', { name: /Make Teams/ }).first()); await sleep(900); r.mark('dialog');
    const btn = p.getByRole('dialog').getByRole('button', { name: /Run the Draw|Replace|Make Teams/ }).last();
    await glide(p, btn); await sleep(500); await btn.click(); await sleep(2600); r.mark('z'); await r.stop(); return r; },
  async live() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/live'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(600); r.mark('a');
    await click(p, p.getByRole('button', { name: /^Start$/ }).first()); await sleep(2600); r.mark('started');
    await click(p, p.getByRole('button', { name: /2 min/ }).first()); await sleep(1800); r.mark('z'); await r.stop(); return r; },
  async mentor() { const { p } = await open(b, 'mentor', 'phone'); await go(p, '/mentor');
    const r = await recorder(p, 'phone'); await sleep(900); r.mark('a');
    const cf = p.getByRole('button', { name: /Confirm|Later/ }).first(); if (await cf.count()) { await tap(p, cf); } await sleep(1300); r.mark('conf');
    const o = p.getByRole('link', { name: /Open Team Workspace/ }).or(p.getByRole('button', { name: /Open Team Workspace/ })).first();
    await tap(p, o); await p.waitForLoadState('networkidle').catch(()=>{}); await sleep(1500); r.mark('ws');
    await swipe(p, 380, 360); await sleep(1100); await swipe(p, 380, 360); await sleep(1100); r.mark('z'); await r.stop(); return r; },
  async wall() { const { p } = await open(b, null, 'laptop'); await go(p, '/wall/e2e-wall-token');
    const r = await recorder(p, 'laptop'); await sleep(500); r.mark('a'); await sleep(16000); r.mark('z'); await r.stop(); return r; },
  async judge() { const { p } = await open(b, 'judge', 'phone'); await go(p, '/judge');
    const r = await recorder(p, 'phone'); await sleep(700); r.mark('a');
    const nx = p.getByRole('button', { name: /^Next/ }).first(); await tap(p, nx); await sleep(700); await tap(p, nx); await sleep(700);
    await swipe(p, 380, 330); await sleep(700);
    const opts = p.getByRole('radio'); const n = await opts.count(); console.log('radios', n);
    for (const i of [3, 9, 13]) if (i < n) { await tap(p, opts.nth(i)); await sleep(500); }
    await swipe(p, 300, 330); await sleep(800); r.mark('z'); await r.stop(); return r; },
  async results() { const { p } = await open(b, 'organiser', 'laptop'); await go(p, '/admin/results'); await p.mouse.move(800, 300);
    const r = await recorder(p, 'laptop'); await sleep(800); r.mark('a');
    await click(p, p.getByRole('button', { name: /Pick the Top 5/ })); await sleep(1300);
    await click(p, p.getByRole('button', { name: /Save Shortlist/ })); await sleep(2200); r.mark('z'); await r.stop(); return r; },
};
for (const name of process.argv.slice(2)) {
  try { const r = await F[name](); const { from = r.marks.a, to = r.marks.z } = {}; const n = Math.round((to - from) / 40);
    writeSeq(r, from, to, n, `${OUT}/${name}`, 'f'); writeFileSync(`${OUT}/${name}.json`, JSON.stringify({ marks: r.marks, n, frames: r.frames.length }));
    console.log(name, 'ok', JSON.stringify(r.marks), 'frames', r.frames.length, 'n', n);
  } catch (e) { console.log(name, 'ERR', e.message.split('\n').slice(0, 3).join(' | ')); }
}
await b.close();
