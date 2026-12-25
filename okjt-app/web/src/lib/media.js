/**
 * Where a stored image or video lives. Uploads are served by the web server
 * straight from /storage (no PHP); old absolute links to the API's
 * /api/storage/… (on any host) are pointed there too. Paths under /assets
 * and /logos are files of this app.
 */
export function mediaUrl(path) {
  if (!path) return '';
  if (path.startsWith('data:') || path.startsWith('blob:')) return path;
  if (/^https?:\/\//.test(path)) {
    const stored = path.match(/^https?:\/\/[^/]+(?:\/api)?\/storage\/(.+)$/);
    return stored ? `/storage/${stored[1]}` : path;
  }
  const clean = path.replace(/^\/+/, '');
  if (clean.startsWith('assets/') || clean.startsWith('logos/') || clean.startsWith('brand/')) return `/${clean}`;
  if (clean.startsWith('api/storage/')) return `/${clean.slice(4)}`;
  if (clean.startsWith('storage/')) return `/${clean}`;
  return `/storage/${clean}`;
}

export const isVideo = (path) => /\.(mp4|webm|mov)(\?.*)?$/i.test(path || '');

/**
 * Lighter copies of the large stock clips that ship with the app, in
 * public/assets/videos/okjt-bg-videos: 1080p for laptops, 540p for phones
 * (a fraction of the 4K file, and no visible difference at that size), and
 * the first frame as a poster, shown at once while the clip loads. Matched by
 * the stock clip's number, so an upload of the same file is lightened too.
 */
const CLIPS = '/assets/videos/okjt-bg-videos/';
const LIGHTER = new Set(['11041433', '14471945', '15254965', '3129671', '3129977', '3141210', '6466100']);
/** Uploads of those clips the CMS stored under a name of its own. */
const UPLOADED = {
  '5bW8wlAPneJks7L4TyuN2ateYOsT0RDp4rBXDTIS.mp4': '6466100',
  '6gD1m6EGg40wZ3rP2JRP2rpfq9wgoCAF2Gixh2wm.mp4': '3129671',
  'MZTuf4gVlfslKKO92C2T4pvPtFXYpigJLdsSxhds.mp4': '3141210',
  'QRtdlmSbZZDLpPeFiyoDvK9W7ftzgGPNwgCjimER.mp4': '15254965',
  'gdzgtx1RJR9DhzWYVnPp9RikpozTllGL0Qr7iS4G.mp4': '11041433',
};

/** A clip's address to play, a phone's smaller one, and its poster: { src, small, poster }. */
export function clipFor(path) {
  const file = String(path || '').split('/').pop();
  const id = UPLOADED[file] || file.match(/^(\d+)[-_]/)?.[1];
  if (id && LIGHTER.has(id)) return { src: `${CLIPS}${id}-1080p.mp4`, small: `${CLIPS}${id}-540p.mp4`, poster: `${CLIPS}${id}-poster.webp` };
  return { src: mediaUrl(path), small: mediaUrl(path), poster: null };
}

/** A clip bigger than this keeps people on a phone waiting (bytes). */
export const HEAVY_CLIP = 3 * 1024 * 1024;
