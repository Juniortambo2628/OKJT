import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import Photo from './Photo.js';
import { Chip } from './ui.js';

// How dark the photo gets behind the words, from their edge to the far one.
const SHADES = {
  soft: 'from-ink-deep/70 via-ink-deep/15 to-transparent',
  medium: 'from-ink-deep/85 via-ink-deep/25 to-transparent',
  strong: 'from-ink-deep/95 via-ink-deep/70 to-ink-deep/25',
};
// With the words at one side, from tablets up. Phones are too narrow for it and keep the bottom.
const SIDES = {
  left: { shade: 'bg-gradient-to-t sm:bg-gradient-to-r', words: 'sm:max-w-[52%]' },
  right: { shade: 'bg-gradient-to-t sm:bg-gradient-to-l', words: 'sm:ml-auto sm:w-full sm:max-w-[52%]' },
};

/**
 * A large rounded card with a photo behind its words — the marketing pages'
 * main building block. Becomes a link when given `to`.
 * With `seed` (the record's id), a card with no photo, or one that won't load,
 * shows the record's own pattern.
 *
 * @param {'left'|'right'} [side] - Keep the words to one side, clear of what the photo shows on the other
 * @param {'soft'|'medium'|'strong'} [shade] - How dark the photo gets behind the words; strong for long text or a bright photo
 */
export default function ImageCard({
  image, seed, title, text, tags = [], to, position, side, shade = 'medium', className = 'min-h-[22rem]', titleClass = 'text-2xl sm:text-3xl', children,
}) {
  const Wrapper = to ? Link : 'div';
  const beside = Object.hasOwn(SIDES, side ?? '') ? SIDES[side] : null;
  const stops = Object.hasOwn(SHADES, shade) ? SHADES[shade] : SHADES.medium;
  const words = (
    <>
      {tags.length > 0 && <div className="mb-3 flex flex-wrap gap-2">{tags.map((tag) => <Chip key={tag}>{tag}</Chip>)}</div>}
      {title && <h3 className={`!font-display !font-normal leading-tight tracking-tight !text-white ${titleClass}`}>{title}</h3>}
      {text && <div className="mt-2 max-w-md text-sm leading-relaxed text-white/80">{text}</div>}
      {children}
    </>
  );
  return (
    <Wrapper
      to={to}
      className={`group relative isolate flex flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 text-white shadow-[0_30px_60px_-35px_color-mix(in_srgb,var(--okjt-shadow,var(--color-ink))_70%,transparent)] sm:p-8 ${className}`}
    >
      <Photo image={image} seed={seed} position={position} className="-z-10" />
      <div className={`okjt-card-shade absolute inset-0 -z-10 ${beside ? beside.shade : 'bg-gradient-to-t'} ${stops}`} />
      {to && (
        <span className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full bg-white/15 backdrop-blur transition-colors group-hover:bg-surface group-hover:text-ink" aria-hidden="true">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      )}
      {beside ? <div className={beside.words}>{words}</div> : words}
    </Wrapper>
  );
}
