import Artwork from './Artwork.js';
import { labelCase } from './labelCase.js';

// The card's own surface behind the words, clearing towards the drawing.
const FADE = 'linear-gradient(90deg, var(--color-surface) 42%, color-mix(in srgb, var(--color-surface) 88%, transparent) 60%, transparent 90%)';

// Tailwind applies hover only where there is a pointer to hover with, so a tap on a phone never starts it.
const DRIFT = 'motion-safe:transition-transform motion-safe:duration-[1800ms] motion-safe:ease-out motion-safe:group-hover/art:translate-x-[2%] motion-safe:group-hover/art:scale-[1.09]';

/**
 * A card with a drawing beside its words: a plan, a welcome, an event with no
 * photo. The words keep to the left, on the card's own surface, so long text
 * never runs over the drawing.
 *
 * With somewhere to go the whole card is the link: `href`, or
 * `as={Link} to="…"` for a router's. With `onClick` alone it is a button.
 *
 * @param {string}    [art]       - The drawing: 'ribbon' (default), 'contours' or 'record'
 * @param {string|number} [seed]  - For 'record': the record's id. The same id always draws the same pattern
 * @param {boolean}   [drift]     - The drawing moves slowly under a pointer; still on phones and with reduced motion
 * @param {ReactNode} [eyebrow]   - A few words at the top
 * @param {ReactNode} title
 * @param {ReactNode} [text]      - Under the title
 * @param {string}    [titleAs]   - The title's element (default h3; a span in a button)
 * @param {ReactNode} [children]  - Below the words, across their column
 */
export default function ArtCard({ as, art = 'ribbon', seed, drift = false, eyebrow, title, text, titleAs, className = '', children, ...rest }) {
  const Card = as ?? (rest.href ? 'a' : rest.onClick ? 'button' : 'div');
  const Title = titleAs ?? (Card === 'button' ? 'span' : 'h3');
  const acts = Card !== 'div';
  return (
    <Card
      {...(Card === 'button' ? { type: 'button' } : {})}
      {...rest}
      data-art-card
      className={`${drift ? 'group/art ' : ''}relative isolate flex min-h-[13rem] w-full flex-col justify-between gap-6 overflow-hidden rounded-2xl border border-tone-200 bg-surface p-5 text-left sm:p-6 ${acts ? 'transition-colors hover:border-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent' : ''} ${className}`}
    >
      <Artwork kind={art} seed={seed} className={drift ? `-z-10 ${DRIFT}` : '-z-10'} />
      <span aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: FADE }} />
      <span className="block w-3/5 text-sm text-soft">{typeof eyebrow === 'string' ? labelCase(eyebrow) : eyebrow}</span>
      <span className="block w-3/5">
        <Title className="block break-words text-xl font-medium leading-tight tracking-tight text-ink sm:text-2xl">{title}</Title>
        {text && <span className="mt-1.5 block text-sm text-soft">{text}</span>}
        {children}
      </span>
    </Card>
  );
}
