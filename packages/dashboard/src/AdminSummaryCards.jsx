import { motion } from 'framer-motion';
import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { SegmentedControl } from '@okjt/ui';
import DashboardIcon from './DashboardIcon.js';
import { useComponentDefaults } from './DashboardProvider.js';
import Figure from './Figure.js';
import MiniChart from './MiniChart.js';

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
 *     label, value, icon: LucideIcon, color,
 *     hint?: string       — secondary line (e.g. "64% of invited"),
 *     onClick?: function  — makes the card a button (e.g. apply a filter),
 *     active?: boolean    — highlights the card (e.g. its filter is applied),
 *     format?: function   — (number) => string, when `value` is a number (formatMoney),
 *     chart?: object      — MiniChart's props: { values, kind: 'line' | 'bars', labels }. The card then has no
 *                           icon: its label and trend share the top line, over the figure and the chart,
 *   }
 * @param {number} [columns=4] - Number of columns on large screens (1-6)
 * @param {object} [period] - { value, options: [{ value, label }], onChange, label? }: a switch over the
 *   cards for the time they cover (plain and bold). The page gives the cards their new figures.
 * @param {boolean} [countUp] - A figure given as a number counts to its new value (0.6 s; at once for
 *   people who ask for less motion)
 *
 * variant="bold" (or componentDefaults.SummaryCards): large glass cards, the
 * label over a big figure, the icon on the right, and an optional `trend`
 * (percent vs. last month; `trendLabel` says otherwise, and `goodWhen: 'down'`
 * gives a fall the good colour: expenses, complaints). Icons may be names (iconFor). Its columns default
 * to the card count (at most 4); `stackOnPhones` puts one card per row on
 * phones (for wide figures such as amounts).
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

// The theme's green, darkened or lightened by its ink, so it reads on a light card and on a dark one.
const GOOD = 'text-[color:color-mix(in_srgb,var(--color-positive)_75%,var(--color-ink))]';

/**
 * What a card with a chart holds. No icon: the chart is its picture, and the
 * figure gets the width. Its label and trend share the top line (the trend goes
 * under the label where the card is narrow).
 */
function ChartCard({ label, value, format, countUp, hint, chart, trend, trendLabel = 'vs. last month', goodWhen = 'up', figure }) {
  const up = trend > 0;
  const down = trend < 0;
  const color = !up && !down ? 'text-tone-500' : (goodWhen === 'down' ? down : up) ? GOOD : 'text-accent-dark';
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm text-soft">
        <p>{label}</p>
        {trend !== undefined && trend !== null && (
          <p className="flex items-center gap-1 whitespace-nowrap text-xs">
            <DashboardIcon icon={up ? 'trend-up' : down ? 'trend-down' : 'trend-flat'} fallback={up ? TrendingUp : down ? TrendingDown : Minus} className={`h-3.5 w-3.5 ${color}`} />
            <span className={`font-semibold ${color}`}>{Math.abs(trend)}%</span>
            <span className="text-muted">{trendLabel}</span>
          </p>
        )}
      </div>
      <p className={`mt-1.5 break-words font-semibold leading-tight tracking-tight text-ink ${figure}`}>
        <Figure value={value} format={format} countUp={countUp} />
      </p>
      {hint && <p className="mt-0.5 truncate text-xs text-muted" title={hint}>{hint}</p>}
      <div className="mt-auto pt-4"><MiniChart label={label} format={format} className="h-14" {...chart} /></div>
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
  // Six/five-up cards are too narrow for an icon between xl and 2xl.
  const iconVisibility = columns >= 5 ? 'flex xl:hidden 2xl:flex' : 'flex';

  return (
    <div className={`grid grid-cols-2 ${gridCols} gap-3 lg:gap-4`}>
      {cards.map((stat, index) => {
        const Icon = stat.icon;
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
            className={`px-3.5 py-3 rounded-2xl bg-surface ring-inset ${stat.chart ? '' : 'flex items-center gap-3 '}text-left min-w-0 transition-shadow ${
              stat.onClick ? 'cursor-pointer hover:ring-2 hover:ring-accent/20' : ''
            } ${stat.active ? 'ring-2 ring-accent/50' : 'ring-1 ring-tone-100'}`}
          >
            {stat.chart ? <ChartCard {...stat} countUp={countUp} figure="text-xl sm:text-2xl" /> : (
              <>
                <div
                  className={`w-9 h-9 rounded-xl items-center justify-center shrink-0 ${iconVisibility}`}
                  style={{ background: `${stat.color}15` }}
                >
                  {Icon && <Icon className="w-5 h-5" style={{ color: stat.color }} />}
                </div>
                <div className="min-w-0">
                  <p className="text-xl font-semibold leading-tight text-body">
                    <Figure value={stat.value} format={stat.format} countUp={countUp} />
                  </p>
                  <p className="text-sm text-muted leading-snug line-clamp-2">
                    {stat.label}
                  </p>
                  {stat.hint && (
                    <p className="text-xs text-tone-400 truncate" title={stat.hint}>
                      {stat.hint}
                    </p>
                  )}
                </div>
              </>
            )}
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
      {cards.map((card) => <BoldStatCard key={card.label} compact={compact} countUp={countUp} {...card} />)}
    </div>
  );
}

/**
 * One large figure. With `onClick` the card is a button (e.g. it applies a
 * filter) and `active` marks it pressed. `compact` suits rows of five or six:
 * a smaller figure, and no icon where the cards are too narrow for one.
 */
export function BoldStatCard({ icon, label, value, trend, hint, onClick, active = false, compact = false, format, chart, countUp = false, trendLabel = 'vs. last month', goodWhen = 'up' }) {
  const up = trend > 0;
  const down = trend < 0;
  const good = goodWhen === 'down' ? down : up;
  const trendColor = !up && !down ? 'text-tone-500' : good ? 'text-emerald-300' : 'text-accent-dark';
  const written = typeof value === 'number' && format ? format(value) : value;

  const Tag = onClick ? 'button' : 'div';
  const interactive = onClick ? 'w-full text-left transition hover:border-accent-dark/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-strong/60' : '';
  const pressed = active ? 'border-accent-strong/50 ring-1 ring-accent-strong/40' : '';

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick ? active : undefined}
      className={`block rounded-2xl border border-tone-100 bg-surface backdrop-blur-xl ${compact ? 'p-4 2xl:p-5' : 'p-5 sm:p-6'} ${interactive} ${pressed}`}
    >
      {chart ? <ChartCard {...{ label, value, format, countUp, hint, chart, trend, trendLabel, goodWhen }} figure={compact ? 'text-xl 2xl:text-2xl' : 'text-2xl sm:text-3xl'} /> : (
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <p className="mb-2 text-sm text-tone-500">{label}</p>
          <p className={`truncate font-semibold tracking-tight text-ink ${compact ? 'text-xl 2xl:text-2xl' : 'text-2xl sm:text-3xl'}`} title={typeof written === 'string' ? written : undefined}><Figure value={value} format={format} countUp={countUp} /></p>
          {hint && <p className="mt-1 truncate text-xs text-tone-400" title={hint}>{hint}</p>}
          {trend !== undefined && trend !== null && (
            <div className="mt-3 flex items-center gap-1.5">
              <DashboardIcon
                icon={up ? 'trend-up' : down ? 'trend-down' : 'trend-flat'}
                fallback={up ? TrendingUp : down ? TrendingDown : Minus}
                className={`${trendColor} text-[length:max(10px,var(--okjt-min-text,0px))]`}
              />
              <span className={`text-xs font-medium ${trendColor}`}>{Math.abs(trend)}%</span>
              <span className="text-xs text-contrast/35">{trendLabel}</span>
            </div>
          )}
        </div>
        <div className={`h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent-soft/10 bg-action/30 ${compact ? 'flex xl:hidden 2xl:flex' : 'flex'}`}>
          <DashboardIcon icon={icon} className="text-base text-accent-soft" />
        </div>
      </div>
      )}
    </Tag>
  );
}
