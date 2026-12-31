import { Link } from 'react-router-dom';
import DashboardIcon from './DashboardIcon.js';
import Drawing from './Drawing.js';
import { useComponentDefaults } from './DashboardProvider.js';

// Each card shows another part of the drawing, so a row of them isn't one stamp repeated.
const PLACES = ['right bottom', 'left top', 'right top', 'left bottom', 'center top', 'center bottom'];
const FADE = 'linear-gradient(to bottom left, #000 20%, transparent 72%)';

// Rows come out full at every width: 6 as 2, 3 or 6 across; 4 as 2 or 4.
const COLUMNS = {
  1: '', 2: 'grid-cols-2', 3: 'grid-cols-1 @md:grid-cols-3', 4: 'grid-cols-2 @3xl:grid-cols-4',
  5: 'grid-cols-2 @3xl:grid-cols-5', 6: 'grid-cols-2 @xl:grid-cols-3 @5xl:grid-cols-6',
};

/**
 * What someone can start from here, as large cards that fill the card they are
 * in, in the opposite colours, with the theme's drawing.
 *
 * @param {Array}   actions          - [{ id?, label, description?, icon?, href | onClick, disabled? }]
 * @param {boolean} [contrast=true]  - the opposite colours (componentDefaults.QuickActionCards)
 * @param {string}  [className]
 */
export default function QuickActionCards(ownProps) {
  const { actions = [], contrast = true, className = '' } = useComponentDefaults('QuickActionCards', ownProps);
  if (!actions.length) return null;
  return (
    <div data-quick-actions className={`@container flex min-w-0 flex-1 flex-col fit:h-full ${className}`}>
      <div className={`grid flex-1 auto-rows-fr gap-3 ${COLUMNS[actions.length] ?? 'grid-cols-2 @xl:grid-cols-3 @5xl:grid-cols-4'}`}>
        {actions.map((action, i) => <ActionCard key={action.id ?? action.label} {...action} contrast={contrast} at={PLACES[i % PLACES.length]} />)}
      </div>
    </div>
  );
}

function ActionCard({ label, description, icon, href, onClick, disabled, contrast, at }) {
  const Card = href && !disabled ? Link : 'button';
  return (
    <Card
      {...(Card === 'button' ? { type: 'button', disabled } : { to: href })}
      onClick={onClick}
      className={`group relative isolate flex min-h-32 min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-2xl border p-4 text-left text-ink no-underline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-60 ${contrast ? 'okjt-contrast border-contrast/10 bg-[var(--okjt-glass-solid,var(--color-surface))] hover:border-accent' : 'border-tone-200 bg-surface hover:border-accent/50'}`}
    >
      <Drawing at={at} fade={FADE} className="inset-0 opacity-45 transition-opacity group-hover:opacity-70 motion-reduce:transition-none" />
      {icon ? <DashboardIcon icon={icon} className="h-6 w-6 shrink-0 text-accent-dark" /> : <span aria-hidden="true" />}
      <span className="block min-w-0">
        <span className="block font-semibold leading-snug [overflow-wrap:anywhere]">{label}</span>
        {description && <span className="mt-1 block text-xs leading-snug text-soft">{description}</span>}
      </span>
    </Card>
  );
}
