import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { live, useProjects } from '../lib/content';
import { mediaUrl } from '../lib/media';
import { clearBackground } from '../lib/logoBackground';
import { inStudioOrder } from '../lib/studio';
import useQuickLook from './Details';

/**
 * Logos this app already has, for products whose Logo isn't uploaded yet
 * (Dashboard → Projects → Logo replaces them).
 */
const KNOWN = [
  { match: /\bnaoa\b/i, src: '/brand/products/naoa.png' },
  { match: /okj ?tech(nologies)?\b.*(studio|platform|portfolio)/i, src: '/logos/OKJT-Logos/OKJTechLogo-White_Transparent.png' },
];

export const logoFor = (project) => project.logo || KNOWN.find((k) => k.match.test(project.title))?.src || null;

/**
 * A logo with any solid background cleared (lib/logoBackground) and its
 * empty transparent margins cut away, and its shape
 * (width ÷ height): { src, ratio }. Logos come from this site, so they can be
 * read on a canvas; if that fails the original is used as it is. Each logo is
 * read once and kept across visits to the page.
 */
const trimmed = new Map();
function trim(url) {
  if (trimmed.has(url)) return trimmed.get(url);
  const job = new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const pixels = ctx.getImageData(0, 0, w, h);
        const { data } = pixels;
        // A logo on a solid background would turn into a white block.
        if (clearBackground(data, w, h)) ctx.putImageData(pixels, 0, 0);
        let top = h; let left = w; let right = -1; let bottom = -1;
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              if (x < left) left = x;
              if (x > right) right = x;
              if (y < top) top = y;
              if (y > bottom) bottom = y;
            }
          }
        }
        if (right < 0) throw new Error('empty');
        const cw = right - left + 1;
        const ch = bottom - top + 1;
        const out = document.createElement('canvas');
        out.width = cw;
        out.height = ch;
        out.getContext('2d').drawImage(canvas, left, top, cw, ch, 0, 0, cw, ch);
        resolve({ src: out.toDataURL('image/png'), ratio: cw / ch });
      } catch {
        resolve({ src: url, ratio: img.naturalWidth / img.naturalHeight || 2 });
      }
    };
    img.onerror = () => resolve({ src: url, ratio: 2 });
    img.src = url;
  });
  trimmed.set(url, job);
  return job;
}

/** Every logo trimmed ({ url: { src, ratio } }), or null until all of them are. */
function useTrimmedAll(urls) {
  const key = urls.join('\n');
  const [state, setState] = useState({ key: null, logos: null });
  useEffect(() => {
    if (!urls.length) return undefined;
    let alive = true;
    Promise.all(urls.map(trim)).then((results) => {
      if (alive) setState({ key, logos: Object.fromEntries(urls.map((u, i) => [u, results[i]])) });
    });
    return () => { alive = false; };
    // `key` stands for `urls`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state.key === key ? state.logos : null;
}

/**
 * Every logo gets the same visual area, so a wide wordmark and a square
 * mark look equally weighty; heights stay within sensible bounds.
 */
const AREA = 9000;
const sizeFor = (ratio) => {
  let height = Math.sqrt(AREA / ratio);
  height = Math.min(84, Math.max(40, height));
  let width = height * ratio;
  if (width > 220) { width = 220; height = width / ratio; }
  return { width: Math.round(width), height: Math.round(height) };
};

/** One product: its logo in white (its own colours on hover), which opens a quick look at it. */
function Mark({ project, trimmed: { src, ratio }, onOpen }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`About ${project.title}`}
      title={project.title}
      onClick={onOpen}
      className="glass flex h-28 w-full items-center justify-center rounded-3xl p-5 transition-colors hover:border-accent/40 sm:h-36"
    >
      <img src={src} alt="" style={sizeFor(ratio)} className="logo-light max-h-full max-w-full object-contain" />
    </button>
  );
}

/**
 * The flagship products' logos in a grid of glass tiles, white. Only products
 * with a logo appear, in the studio's order, and each opens its quick look.
 * The tiles are held open while the logos are fetched and trimmed, then the
 * logos fade in together at their final size, so nothing moves.
 */
export default function FlagshipLogos() {
  const { data, isPending } = useProjects();
  const { look, dialog } = useQuickLook();
  const marks = inStudioOrder(live(data).filter((p) => p.type === 'flagship'))
    .map((project) => ({ project, logo: logoFor(project) }))
    // One mark per product name (a product may be listed twice).
    .filter((m, i, all) => m.logo && all.findIndex((o) => o.logo === m.logo) === i)
    .map((m) => ({ ...m, url: mediaUrl(m.logo) }));
  const logos = useTrimmedAll(marks.map((m) => m.url));
  if (!isPending && !marks.length) return null;
  const projects = marks.map((m) => m.project);
  return (
    <>
      {dialog}
      <ul aria-label="Flagship products" aria-busy={!logos || undefined} className="grid grid-cols-2 gap-3 sm:gap-4">
        {logos
          ? marks.map(({ project, url }) => (
            <motion.li key={project.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="odd:last:col-span-2">
              <Mark project={project} trimmed={logos[url]} onOpen={() => look('project', projects, project, { eyebrow: 'Flagship Products', title: 'What the Studio Has Built' })} />
            </motion.li>
          ))
          : Array.from({ length: marks.length || 6 }, (_, i) => <li key={i} aria-hidden="true" className="glass h-28 rounded-3xl odd:last:col-span-2 sm:h-36" />)}
      </ul>
    </>
  );
}
