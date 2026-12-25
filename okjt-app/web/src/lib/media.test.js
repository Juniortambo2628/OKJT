import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { clipFor } from './media.js';

const file = (path) => new URL(`../../public${path}`, import.meta.url);

test('the stock clips have lighter copies, whatever name they were uploaded under', () => {
  for (const [path, id] of [
    ['/assets/videos/okjt-bg-videos/3129977-uhd_3840_2160_30fps - Trim.mp4', '3129977'],
    ['https://api.okjtech.co.ke/api/storage/uploads/14471945_3840_2160_30fps.mp4', '14471945'],
    ['/storage/uploads/6gD1m6EGg40wZ3rP2JRP2rpfq9wgoCAF2Gixh2wm.mp4', '3129671'],
    ['/storage/uploads/5bW8wlAPneJks7L4TyuN2ateYOsT0RDp4rBXDTIS.mp4', '6466100'],
    ['/storage/uploads/MZTuf4gVlfslKKO92C2T4pvPtFXYpigJLdsSxhds.mp4', '3141210'],
    ['/storage/uploads/QRtdlmSbZZDLpPeFiyoDvK9W7ftzgGPNwgCjimER.mp4', '15254965'],
    ['/storage/uploads/gdzgtx1RJR9DhzWYVnPp9RikpozTllGL0Qr7iS4G.mp4', '11041433'],
  ]) {
    const { src, small, poster } = clipFor(path);
    assert.ok(src.endsWith(`/${id}-1080p.mp4`), path);
    for (const made of [src, small, poster]) assert.ok(existsSync(file(made)), made);
    assert.ok(statSync(file(src)).size < 3e6, `${src} is under 3 MB`);
    assert.ok(statSync(file(small)).size < 1.3e6, `${small} is under 1.3 MB`);
  }
});

test('any other clip plays as it was uploaded', () => {
  assert.deepEqual(clipFor('/storage/uploads/ours.mp4'), { src: '/storage/uploads/ours.mp4', small: '/storage/uploads/ours.mp4', poster: null });
});
