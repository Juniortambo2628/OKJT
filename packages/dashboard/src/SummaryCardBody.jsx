import { Minus, TrendingDown, TrendingUp } from 'lucide-react';
import DashboardIcon from './DashboardIcon.js';
import Figure from './Figure.js';
import MiniChart from './MiniChart.js';

// The theme's green, darkened or lightened by its ink, so it reads on a light card and on a dark one.
const GOOD = 'text-[color:color-mix(in_srgb,var(--color-positive)_75%,var(--color-ink))]';

/**
 * What every summary card holds, with no icon, so the figure gets the width:
 * its label and trend on the top line (the trend goes under the label where the
 * card is narrow), the figure, the hint and the chart.
 */
export default function SummaryCardBody({ label, value, format, countUp, hint, chart, trend, trendLabel = 'vs. last month', goodWhen = 'up', figure }) {
  const up = trend > 0;
  const down = trend < 0;
  const color = !up && !down ? 'text-tone-500' : (goodWhen === 'down' ? down : up) ? GOOD : 'text-accent-dark';
  return (
    <div className="flex h-full min-w-0 flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 text-sm text-soft">
        <p>{label}</p>
        {trend !== undefined && trend !== null && (
          <p className="flex items-center gap-1 whitespace-nowrap text-xs">
            <DashboardIcon icon={up ? 'trend-up' : down ? 'trend-down' : 'trend-flat'} fallback={up ? TrendingUp : down ? TrendingDown : Minus} className={`h-3.5 w-3.5 text-xs leading-none ${color}`} />
            <span className={`font-semibold ${color}`}>{Math.abs(trend)}%</span>
            <span className="text-muted">{trendLabel}</span>
          </p>
        )}
      </div>
      <p className={`mt-1.5 break-words font-semibold leading-tight tracking-tight text-ink ${figure}`}>
        <Figure value={value} format={format} countUp={countUp} />
      </p>
      {hint && <p className="mt-0.5 truncate text-xs text-muted" title={hint}>{hint}</p>}
      {chart && <div className="mt-auto pt-4"><MiniChart label={label} format={format} className="h-14" {...chart} /></div>}
    </div>
  );
}
