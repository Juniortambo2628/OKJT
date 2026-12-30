import { motion } from 'framer-motion';
import { SegmentedControl } from '@okjt/ui';
import { useComponentDefaults } from './DashboardProvider.js';
import SummaryCardBody from './SummaryCardBody.js';

// Phones: two per row. From tablets up, one row when the cards fit (so four
// cards never leave one alone on a second row).
const gridColumns = {
  1: 'md:grid-cols-1',
  2: 'md:grid-cols-2',
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-4',
  5: 'md:grid-cols-3 xl:grid-cols-5',
  6: 'md:grid-cols-3 xl:grid-cols-6',
};

/**
 * AdminSummaryCards — compact overview stat cards for admin pages.
 *
 * @param {Array} cards - Array of {
 *     label, value,
 *     trend?: number      — percent against last month, beside the label. `trendLabel` says otherwise, and
 *                           `goodWhen: 'down'` gives a fall the good colour (expenses, complaints),
 *     hint?: string       — secondary line (e.g. "64% of invited"),
 *     onClick?: function  — makes the card a button (e.g. apply a filter),
 *     active?: boolean    — highlights the card (e.g. its filter is applied),
 *     contrast?: boolean  — the opposite colours (dark on a light page, light on a dark one), for the one
 *                           figure to see first,
 *     format?: function   — (number) => string, when `value` is a number (formatMoney),
 *     chart?: object      — MiniChart's props: { values, kind: 'line' | 'bars', labels }, under the figure,
 *   }
 * Cards have no icon: `icon` and `color` from before are left out.
 *
 * @param {number} [columns=4] - Number of columns on large screens (1-6)
 * @param {object} [period] - { value, options: [{ value, label }], onChange, label? }: a switch over the
 *   cards for the time they cover (plain and bold). The page gives the cards their new figures.
 * @param {boolean} [countUp] - A figure given as a number counts to its new value (0.6 s; at once for
 *   people who ask for less motion)
 *
 * variant="bold" (or componentDefaults.SummaryCards): larger cards and figures.
 * Its columns default to the card count (at most 4); `stackOnPhones` puts one
 * card per row on phones (for wide figures such as amounts).
 *
 * variant="stats": just the figures, as on a landing page's hero: a large light
 * number, its label under it and a thin line between them. No card, so it takes
 * little room; with AdminPageLayout's `compact` it sits beside the title. A
 * figure with `onClick` is a button, underlined while `active`.
 */
export default function AdminSummaryCards(ownProps) {
  const { variant = 'plain', ...props } = useComponentDefaults('SummaryCards', ownProps);
  if (variant === 'stats') return <Stats {...props} />;
  const { period, ...rest } = props;
  const cards = variant === 'bold' ? <BoldSummaryCards {...rest} /> : <PlainSummaryCards {...rest} />;
  if (!period || !rest.cards?.length) return cards;
  return (
    <div className="space-y-3">
      <div className="flex sm:justify-end">
        <SegmentedControl sliding size="sm" options={period.options} value={period.value} onChange={period.onChange} aria-label={period.label || 'Period'} />
      </div>
      {cards}
    </div>
  );
}

function Stats({ cards = [] }) {
  if (!cards.length) return null;
  return (
    <div data-summary="stats" className="flex flex-wrap gap-y-3">
      {cards.map((card, index) => {
        const Tag = card.onClick ? 'button' : 'div';
        return (
          <Tag
            key={card.label}
            type={card.onClick ? 'button' : undefined}
            onClick={card.onClick}
            aria-pressed={card.onClick ? !!card.active : undefined}
            title={card.hint}
            // Phones: a label breaks over two lines before a figure drops to a second row.
            className={`min-w-0 max-w-max grow basis-[min-content] px-3 text-left sm:max-w-none sm:grow-0 sm:basis-auto sm:px-6 ${index ? 'border-l border-contrast/15' : 'pl-0 sm:pl-0'} ${card.onClick ? 'group' : ''}`}
          >
            <span className="block whitespace-nowrap font-display text-lg font-extralight leading-none text-ink sm:text-3xl">{card.value}</span>
            <span className={`mt-1.5 block text-xs text-soft ${card.active ? 'underline decoration-accent decoration-2 underline-offset-4' : 'group-hover:text-ink'}`}>{card.label}</span>
          </Tag>
        );
      })}
    </div>
  );
}

function PlainSummaryCards({ cards = [], columns = 4, countUp = false }) {
  if (!cards.length) return null;

  const gridCols = gridColumns[columns] || gridColumns[4];

  return (
    <div className={`grid grid-cols-2 ${gridCols} gap-3 lg:gap-4`}>
      {cards.map((stat, index) => {
        const Tag = stat.onClick ? motion.button : motion.div;
        return (
          <Tag
            key={stat.label}
            type={stat.onClick ? 'button' : undefined}
            onClick={stat.onClick}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.2 }}
            aria-pressed={stat.onClick ? !!stat.active : undefined}
            className={`okjt-panel px-3.5 py-3 rounded-2xl bg-surface ring-inset text-left min-w-0 transition-shadow ${
              stat.onClick ? 'cursor-pointer hover:ring-2 hover:ring-accent/20' : ''
            } ${stat.active ? 'ring-2 ring-accent/50' : 'ring-1 ring-tone-100'}${stat.contrast ? ' okjt-contrast' : ''}`}
          >
            <SummaryCardBody {...stat} countUp={countUp} figure="text-xl sm:text-2xl" />
          </Tag>
        );
      })}
    </div>
  );
}

// Bold: phones two per row (one for a single card); from tablets up one row
// when the cards fit, so four never leave one alone on a second row.
const boldColumns = {
  1: 'grid-cols-1',
  2: 'grid-cols-2',
  3: 'grid-cols-2 md:grid-cols-3',
  4: 'grid-cols-2 xl:grid-cols-4',
  5: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-5',
  6: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-6',
};

function BoldSummaryCards({ cards = [], columns, stackOnPhones = false, countUp = false }) {
  if (!cards.length) return null;
  let cols = boldColumns[columns ?? Math.min(cards.length, 4)] || boldColumns[4];
  const compact = (columns ?? cards.length) >= 5;
  if (stackOnPhones) cols = cols.replace(/^grid-cols-2\b/, 'grid-cols-1 sm:grid-cols-2');

  return (
    <div className={`grid gap-3 lg:gap-4 ${cols}`}>
      {cards.map((card) => <BoldStatCard key={card.label} compact={compact} roomy={stackOnPhones || cards.length === 1} countUp={countUp} {...card} />)}
    </div>
  );
}

/**
 * One large figure. With `onClick` the card is a button (e.g. it applies a
 * filter) and `active` marks it pressed. `compact` suits rows of five or six:
 * a smaller figure; without `roomy` it is smaller on phones too, where two share a row.
 */
export function BoldStatCard({ onClick, active = false, compact = false, roomy = true, contrast = false, ...card }) {
  const Tag = onClick ? 'button' : 'div';
  const interactive = onClick ? 'w-full text-left transition hover:border-accent-dark/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong/60' : '';
  const pressed = active ? 'border-accent-strong/50 ring-1 ring-accent-strong/40' : '';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      className={`block okjt-panel rounded-2xl border border-tone-100 bg-surface backdrop-blur-xl ${compact ? 'p-4 2xl:p-5' : 'p-5 sm:p-6'} ${interactive} ${pressed}${contrast ? ' okjt-contrast' : ''}`}
    >
      <SummaryCardBody {...card} figure={compact ? 'text-xl 2xl:text-2xl' : `${roomy ? 'text-2xl' : 'text-xl'} sm:text-3xl`} />
    </Tag>
  );
}
