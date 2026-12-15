import { createRequire } from 'module';
import { mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'fs';
export const { chromium } = createRequire(import.meta.url)('playwright');
export const BASE = 'http://127.0.0.1:8123';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CURSOR = `(() => { const add = () => { if (document.getElementById('__cur')) return; const c = document.createElement('div'); c.id='__cur';
 c.style.cssText='position:fixed;left:-40px;top:-40px;width:22px;height:22px;z-index:2147483647;pointer-events:none;transition:transform .12s';
 c.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24"><path d="M4 2l15 11-6.5 1 3.5 7.5-3 1.3-3.4-7.6L4 20z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
 document.documentElement.appendChild(c);
 addEventListener('mousemove', e => { c.style.left=e.clientX-3+'px'; c.style.top=e.clientY-2+'px'; }, true);
 addEventListener('mousedown', () => c.style.transform='scale(.82)', true); addEventListener('mouseup', () => c.style.transform='', true); };
 if (document.readyState==='loading') addEventListener('DOMContentLoaded', add); else add(); })();`;
const TOUCH = `(() => { addEventListener('touchstart', e => { const t=e.touches[0]; if(!t) return; const d=document.createElement('div');
 d.style.cssText='position:fixed;left:'+(t.clientX-22)+'px;top:'+(t.clientY-22)+'px;width:44px;height:44px;border-radius:50%;background:rgba(15,118,110,.28);border:2px solid rgba(15,118,110,.6);z-index:2147483647;pointer-events:none;transition:opacity .45s,transform .45s';
 document.documentElement.appendChild(d); setTimeout(()=>{d.style.opacity='0';d.style.transform='scale(1.4)'},180); setTimeout(()=>d.remove(),700); }, true); })();`;
const sessions = {};
export async function login(browser, role) {
  if (!role) return null;
  if (!sessions[role]) {
    const c = await browser.newContext(); const p = await c.newPage();
    await p.goto(BASE + '/login'); await p.fill('#email', `${role}@genalpha.okjtech.co.ke`); await p.fill('#password', 'password');
    await Promise.all([p.waitForURL((u) => !u.pathname.startsWith('/login')), p.click('button[type=submit]')]);
    await p.evaluate(() => localStorage.setItem('admin-tutorial-complete', 'true'));
    sessions[role] = await c.storageState(); await c.close();
  }
  return sessions[role];
}
export async function open(browser, role, device) {
  const storageState = await login(browser, role);
  const opts = device === 'phone'
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36' }
    : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
  const c = await browser.newContext({ ...opts, ...(storageState ? { storageState } : {}) });
  await c.addInitScript(() => { try { localStorage.setItem('admin-tutorial-complete', 'true'); } catch {} });
  await c.addInitScript(device === 'phone' ? TOUCH : CURSOR);
  const p = await c.newPage();
  return { c, p };
}
export async function recorder(page, device) {
  const cdp = await page.context().newCDPSession(page);
  const frames = []; const marks = {};
  cdp.on('Page.screencastFrame', async (f) => { frames.push({ t: Date.now(), data: f.data }); cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); });
  const [w, h] = device === 'phone' ? [585, 1266] : [1440, 900];
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: w, maxHeight: h, everyNthFrame: 1 });
  const t0 = Date.now();
  return { frames, marks, now: () => Date.now() - t0, mark(n) { marks[n] = Date.now() - t0; console.log('mark', n, marks[n]); }, async stop() { await cdp.send('Page.stopScreencast').catch(() => {}); }, t0 };
}
// Writes n frames sampled evenly between fromMs and toMs (relative to recorder start).
export function writeSeq(r, from, to, n, outDir, prefix) {
  mkdirSync(outDir, { recursive: true });
  for (const f of readdirSync(outDir)) if (f.startsWith(prefix + '_')) unlinkSync(`${outDir}/${f}`);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const t = r.t0 + from + (to - from) * i / (n - 1);
    while (j + 1 < r.frames.length && r.frames[j + 1].t <= t) j++;
    writeFileSync(`${outDir}/${prefix}_${String(i).padStart(2, '0')}.jpg`, Buffer.from(r.frames[j].data, 'base64'));
  }
}
// Natural motion helpers
export async function glide(p, loc, steps = 28) { const b = await loc.boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps }); return b; }
export async function click(p, loc, steps = 28) { await loc.scrollIntoViewIfNeeded().catch(() => {}); await glide(p, loc, steps); await sleep(160); await p.mouse.down(); await sleep(70); await p.mouse.up(); }
export async function wheel(p, total, ms) { const n = Math.round(ms / 16); let done = 0; for (let i = 1; i <= n; i++) { const e = 0.5 - Math.cos(Math.PI * i / n) / 2; const d = Math.round(total * e) - done; done += d; if (d) await p.mouse.wheel(0, d); await sleep(16); } }
export async function swipe(p, dy, ms = 380, x = 200, y = 600) {
  const cdp = await p.context().newCDPSession(p); const n = Math.max(6, Math.round(ms / 16));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= n; i++) { const e = 1 - Math.pow(1 - i / n, 2); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y - dy * e }] }); await sleep(16); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await cdp.detach();
}
export async function tap(p, loc) { await loc.scrollIntoViewIfNeeded().catch(() => {}); const b = await loc.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); }
export async function type(p, loc, text, delay = 55) { await loc.click(); await p.keyboard.type(text, { delay }); }
