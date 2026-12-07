import { useId } from 'react';

/**
 * One block of the companion page: a card with a heading that names it as a region.
 * `bare`: the block sits inside a card that already has the title (a dashboard's shared section
 * card), so it drops its own frame and heading and keeps only its actions and content.
 */
export default function Section({ title, level = 2, actions, bare = false, children, className = '', ...rest }) {
  const id = useId();
  const Heading = level === 3 ? 'h3' : 'h2';
  if (bare) {
    return (
      <div className={className} {...rest}>
        {actions && <div className="mb-3 flex flex-wrap justify-end gap-2">{actions}</div>}
        {children}
      </div>
    );
  }
  return (
    <section aria-labelledby={`${id}-h`} className={`rounded-2xl border border-tone-100 bg-surface p-5 shadow-sm ${className}`} {...rest}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Heading id={`${id}-h`} className="text-lg font-semibold text-ink">{title}</Heading>
        {actions}
      </div>
      {children}
    </section>
  );
}
