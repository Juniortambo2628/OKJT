import { useId } from 'react';

/** One block of the companion page: a card with a heading that names it as a region. */
export default function Section({ title, level = 2, actions, children, className = '', ...rest }) {
  const id = useId();
  const Heading = level === 3 ? 'h3' : 'h2';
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
