import { labelCase } from './labelCase.js';

/**
 * A card made like a folder: a picture inside, and a flap with a tab over its
 * lower half holding the number, title and text. Hovering or focusing slides the
 * flap down to show more of the picture. Where there is no hover (touch), the
 * flap stays put with everything readable.
 *
 *   <FolderCard number="01" title="Set Up the Job" text="…" image={photo} onOpen={() => open('setup')} />
 *
 * @param {Function} [onOpen] - Makes the whole card a button (e.g. to open a DetailDialog)
 */
export default function FolderCard({ number, title, text, image, alt = '', onOpen, openLabel = 'Read more', className = '' }) {
  const Tag = onOpen ? 'button' : 'article';
  return (
    <Tag
      type={onOpen ? 'button' : undefined}
      onClick={onOpen}
      aria-haspopup={onOpen ? 'dialog' : undefined}
      className={`okjt-folder group relative isolate block h-[22rem] w-full overflow-hidden rounded-3xl border border-line bg-tint text-left ${className}`}
    >
      {image && <img src={image} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-3/4 w-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105" />}
      <span className="absolute inset-x-0 bottom-0 block transition-transform duration-500 ease-out motion-safe:group-hover:translate-y-[4.5rem] motion-safe:group-focus-visible:translate-y-[4.5rem]">
        {/* The tab: the flap's raised corner, with the number on it. */}
        <span className="block h-9 w-28 rounded-t-2xl bg-surface px-5 pt-3 text-sm font-semibold text-accent">{number}</span>
        <span className="block h-52 rounded-tr-3xl bg-surface px-5 pb-5 pt-3">
          <span className="block font-display text-2xl leading-tight text-ink">{labelCase(title)}</span>
          {text && <span className="mt-2 line-clamp-3 block text-sm leading-relaxed text-soft">{text}</span>}
          {onOpen && <span className="mt-3 block text-sm font-semibold text-accent">{labelCase(openLabel)}</span>}
        </span>
      </span>
    </Tag>
  );
}
