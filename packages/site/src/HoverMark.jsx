import { useContext } from 'react';
import { SiteContext } from './SiteProvider.js';

/**
 * Whether links and tabs mark hover with a dot (`site.linkHover: 'dot'`).
 * Off by default, so pages look as they always have.
 */
export function useLinkHover() {
  return useContext(SiteContext)?.linkHover === 'dot';
}

/** Classes the link or tab itself needs when the mark is on. */
export const MARK_HOST = 'group/mark relative';

// Where the dot sits and how far the label slides: `pill` inside a padded
// pill or row, `flush` for bare text links (the dot takes the label's place).
const PLACES = {
  pill: { dot: 'left-2', slide: 'motion-safe:group-hover/mark:translate-x-1.5 motion-safe:group-focus-visible/mark:translate-x-1.5' },
  flush: { dot: 'left-0', slide: 'motion-safe:group-hover/mark:translate-x-2.5 motion-safe:group-focus-visible/mark:translate-x-2.5' },
};

const TONES = { accent: 'bg-accent', soft: 'bg-accent-soft' };

/**
 * The label of a link or tab that, on hover or keyboard focus, slides a few
 * pixels sideways with a small dot fading in on its left. Nothing is drawn
 * behind the label, so it never clashes with a rounded container. Without
 * `on` it renders the children untouched. The host needs MARK_HOST.
 * `inner` is the wrapper's own layout (e.g. `flex items-center gap-3`).
 */
export function HoverMark({ on, place = 'pill', tone = 'accent', inner = 'inline-block', children }) {
  if (!on) return children;
  const { dot, slide } = PLACES[place];
  return (
    <>
      <span
        aria-hidden="true"
        className={`okjt-hover-dot pointer-events-none absolute top-1/2 h-1 w-1 -translate-y-1/2 scale-0 rounded-full opacity-0 transition duration-300 ease-out group-hover/mark:scale-100 group-hover/mark:opacity-100 group-focus-visible/mark:scale-100 group-focus-visible/mark:opacity-100 ${dot} ${TONES[tone]}`}
      />
      <span className={`${inner} transition-transform duration-300 ease-out ${slide}`}>{children}</span>
    </>
  );
}
