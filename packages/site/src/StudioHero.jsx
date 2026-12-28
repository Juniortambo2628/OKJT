import { useRef } from 'react';
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion';
import { Container, Eyebrow } from './ui.js';
import { BlurWords, Reveal, StatRow, useStill } from './StudioMotion.js';
import { HERO_BOX, HERO_LEAD, TITLE_XL } from './studioStyle.js';

/**
 * A full-screen hero: a slow push-in on the picture, a little parallax with
 * the pointer, a soft glow that breathes and a camera flash now and then.
 *
 * @param {string} [image]  - The photo's address
 * @param {node}   [media]  - Or anything that fills its parent (a looping clip)
 * @param {boolean} [flash] - The camera flash (default true)
 * @param {boolean} [scrim] - Darken the picture under the words: for one nobody chose for
 *                            this place (a photo by day, someone's own logo)
 */
export function LiveHero({ image, media, flash = true, scrim = false, children }) {
  const still = useStill();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1.05, 1.25]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);
  const x = useSpring(useMotionValue(0), { stiffness: 40, damping: 15 });
  const y = useSpring(useMotionValue(0), { stiffness: 40, damping: 15 });
  const move = (e) => {
    if (still) return;
    x.set((e.clientX / window.innerWidth - 0.5) * -24);
    y.set((e.clientY / window.innerHeight - 0.5) * -16);
  };
  return (
    <section id="hero" ref={ref} onPointerMove={move} className="relative isolate min-h-[100svh] overflow-hidden">
      <motion.div className="absolute inset-[-4%] -z-20 bg-cover bg-center" style={{ backgroundImage: image ? `url("${image}")` : undefined, scale: still ? 1.05 : scale, x, y }}>{media}</motion.div>
      {scrim && <div data-scrim className="absolute inset-0 -z-10 bg-gradient-to-t from-paper/80 via-paper/40 to-transparent lg:bg-gradient-to-r lg:from-paper/50 lg:via-transparent" />}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_20%_40%,transparent_0%,color-mix(in_srgb,var(--color-paper)_55%,transparent)_55%,color-mix(in_srgb,var(--color-paper)_92%,transparent)_100%)]" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-56 bg-gradient-to-b from-transparent to-paper" />
      <div className={`okjt-softbox -z-10 ${still ? '' : 'is-live'}`} />
      {flash && !still && <div className="okjt-flash -z-10" />}
      <motion.div style={{ opacity: still ? 1 : fade }} className="relative">{children}</motion.div>
    </section>
  );
}

/**
 * The hero of a studio page: the small line, the title (a second line in the
 * accent), a few words, the buttons and the numbers, all on the first screen.
 * `above` is anything over the small line, such as breadcrumbs.
 */
export function StudioHero({ image, media, flash, scrim, above, eyebrow, title, accent, children, lead, actions, stats, titleClass = TITLE_XL }) {
  return (
    <LiveHero image={image} media={media} flash={flash} scrim={scrim}>
      <Container>
        <div className={HERO_BOX}>
          {above}
          {eyebrow && <Reveal now y={10}><Eyebrow>{eyebrow}</Eyebrow></Reveal>}
          <h1 className={`mt-3 max-w-6xl sm:mt-5 ${titleClass} text-ink`}>
            {children ?? <><BlurWords text={title} />{accent && <span className="block text-accent"><BlurWords text={accent} delay={0.35} /></span>}</>}
          </h1>
          <div className="mt-5 grid grid-cols-1 gap-5 sm:mt-10 sm:gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <Reveal now delay={0.6}>
              {lead && <p className={HERO_LEAD}>{lead}</p>}
              {actions && <div className="mt-5 flex flex-wrap gap-3 sm:mt-7">{actions}</div>}
            </Reveal>
            {stats?.length > 0 && <Reveal now delay={0.8}><StatRow stats={stats} /></Reveal>}
          </div>
        </div>
      </Container>
    </LiveHero>
  );
}
