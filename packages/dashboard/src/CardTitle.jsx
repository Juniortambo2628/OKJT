import { forwardRef } from 'react';
import { labelCase } from '@okjt/ui';
import { useComponentDefaults } from './DashboardProvider.js';

const SIZES = {
  md: 'min-h-9 gap-2.5 rounded-[1.125rem] px-3.5 py-1 text-base',
  sm: 'min-h-8 gap-2 rounded-2xl px-3 py-0.5 text-sm',
};

// A question or a sentence for a heading reads as it was written.
const SENTENCE = /[?!.]$/;

/**
 * A card's heading: the badge's glass pill with a short vertical line in the
 * accent, so a card reads as one family with the statuses in it. A long one
 * wraps inside its pill. Title Case, but for a question or a sentence.
 *
 * For a card of a project's own; the kit's cards, side panel and notifications
 * have it already. `componentDefaults: { CardTitle: { variant: 'plain' } }`
 * makes them all plain words again.
 *
 * @param {'h2'|'h3'|'h4'} [as='h2']
 * @param {'md'|'sm'}  [size='md'] - 'sm' for a panel or a menu
 * @param {'pill'|'plain'} [variant='pill']
 * @param {string} [plainClassName] - How it looks as plain words
 * @param {ReactNode} [end]       - After the words, in the pill (a count)
 * @param {string} [className]
 */
const CardTitle = forwardRef(function CardTitle(ownProps, ref) {
  const { as: Tag = 'h2', size = 'md', variant = 'pill', plainClassName = 'text-lg font-semibold text-ink', className = '', end, children, ...rest } = useComponentDefaults('CardTitle', ownProps);
  if (variant === 'plain') return <Tag ref={ref} className={`${plainClassName} ${className}`.trim()} {...rest}>{children}{end}</Tag>;
  return (
    <Tag
      ref={ref}
      data-card-title
      className={`inline-flex w-fit max-w-full items-center border border-contrast/20 bg-contrast/5 font-semibold leading-snug text-ink ${SIZES[size] || SIZES.md} ${className}`.trim()}
      {...rest}
    >
      <span aria-hidden="true" className="h-4 w-0.5 shrink-0 rounded-full bg-accent" />
      <span className="min-w-0 [overflow-wrap:anywhere]">{typeof children === 'string' && SENTENCE.test(children) ? children : labelCase(children)}</span>
      {end}
    </Tag>
  );
});

export default CardTitle;
