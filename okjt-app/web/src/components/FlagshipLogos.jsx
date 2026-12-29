import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { live, useProjects } from '../lib/content';
import { mediaUrl } from '../lib/media';
import { clearBackground } from '../lib/logoBackground';
import { inStudioOrder } from '../lib/studio';
import { rowsOf, sizeFor } from '../lib/logoGrid';
import useQuickLook from './Details';

/**
 * Logos this app already has, for products whose Logo isn't uploaded yet
 * (Dashboard → Projects → Logo replaces them).
 */
const KNOWN = [
  { match: /\bnaoa\b/i, src: '/brand/products/naoa.png' },
  { match: /okj ?tech(nologies)?\b.*(studio|platform|portfolio)/i, src: '/logos/OKJT-Logos/OKJTechLogo-White_Transparent-480.webp' },
];

export const logoFor = (project) => project.logo || KNOWN.find((k) => k.match.test(project.title))?.src || null;

/**
 * A logo with any solid background cleared (lib/logoBackground) and its
 * empty transparent margins cut away, and its shape
 * (width ÷ height) and how much of it is filled: { src, ratio, ink }. Logos come from this site, so they can be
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
        let top = h; let left = w; let right = -1; let bottom = -1; let filled = 0;
        for (let y = 0; y < h; y += 1) {
          for (let x = 0; x < w; x += 1) {
            if (data[(y * w + x) * 4 + 3] > 16) {
              filled += 1;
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
        resolve({ src: out.toDataURL('image/png'), ratio: cw / ch, ink: filled / (cw * ch) });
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

/** Every logo trimmed ({ url: { src, ratio, ink } }), or null until all of them are. */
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

/** Where a row's first logo starts, on six columns with two to a logo, so short rows are centred. */
const START = { 1: 'col-start-3', 2: 'col-start-2', 3: '' };

/** One product: its logo in white (its own colours on hover), which opens a quick look at it. */
function Mark({ project, logo, delay, onOpen }) {
  const { width, height } = sizeFor(logo.ratio, logo.ink);
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={`About ${project.title}`}
      title={project.title}
      onClick={onOpen}
      className="flex h-24 w-full items-center justify-center rounded-2xl [--logo:0.76] focus-visible:outline-2 focus-visible:outline-accent sm:h-32 sm:[--logo:1]"
    >
      <span className="logo-float flex max-w-full" style={{ animationDelay: `${delay}s` }}>
        <img src={logo.src} alt="" style={{ width: `calc(${width}px * var(--logo))`, height: `calc(${height}px * var(--logo))` }} className="logo-light max-w-full object-contain" />
      </span>
    </button>
  );
}

/**
 * The flagship products' logos in three centred rows, white, with nothing
 * behind them: they float on the page, drifting slightly (still for people who
 * ask for less motion). Only products with a logo appear, in the studio's
 * order, and each opens its quick look. `only`: these slugs, and `about` the
 * quick look's words. The rows are held open while the logos
 * are fetched and trimmed, then the logos fade in at their final size.
 */
export default function FlagshipLogos({ only, label = 'Flagship products', about = { eyebrow: 'Flagship Products', title: 'What the Studio Has Built' } }) {
  const { data, isPending } = useProjects();
  const { look, dialog } = useQuickLook();
  const marks = inStudioOrder(live(data).filter((p) => only ? only.includes(p.slug) : p.type === 'flagship'))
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
      <ul aria-label={label} aria-busy={!logos || undefined} className="grid grid-cols-6 gap-y-4 sm:gap-y-6">
        {rowsOf(logos ? marks : Array(marks.length || 7).fill(null)).flatMap((row, y) => row.map((mark, x) => {
          const place = `col-span-2 ${x === 0 ? START[row.length] : ''}`;
          if (!mark) return <li key={`${y}-${x}`} aria-hidden="true" className={`h-24 sm:h-32 ${place}`} />;
          const { project, url } = mark;
          return (
            <motion.li key={project.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className={place}>
              <Mark project={project} logo={logos[url]} delay={-(y * 1.7 + x * 2.6)} onOpen={() => look('project', projects, project, about)} />
            </motion.li>
          );
        }))}
      </ul>
    </>
  );
}
