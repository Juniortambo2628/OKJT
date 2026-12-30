const isNumber = (v) => typeof v === 'number' && Number.isFinite(v);

/** The chart in words, for people who can't see it: "Income: 3 points, 120 to 180; lowest 90, highest 180". */
function describe({ label, numbers, format }) {
  const range = `lowest ${format(Math.min(...numbers))}, highest ${format(Math.max(...numbers))}`;
  return `${label ? `${label}: ` : ''}${numbers.length} points, ${format(numbers[0])} to ${format(numbers.at(-1))}; ${range}`;
}

/**
 * MiniChart — a small chart that sits with a figure and shows how it got there.
 * No axes or grid: the figure beside it is the number to read.
 *
 * @param {number[]} values      - Oldest first. Anything that isn't a number is a gap
 * @param {'line'|'bars'} [kind='line'] - A line for something continuous, bars for separate totals (months)
 * @param {string[]} [labels]    - One per value; the first and last are written under the chart
 * @param {string}   [label]     - What it shows, for screen readers
 * @param {function} [format]    - (value) => string, for the words screen readers get and a bar's tooltip
 * @param {string}   [className] - Its height, `h-12` to begin with
 */
export default function MiniChart({ values = [], kind = 'line', labels, label, format = String, className = 'h-12' }) {
  const numbers = values.filter(isNumber);
  if (numbers.length < (kind === 'bars' ? 1 : 2)) return null;
  const Chart = kind === 'bars' ? Bars : Line;
  return (
    <div data-mini-chart={kind} className="w-full">
      <div role="img" aria-label={describe({ label, numbers, format })} className={`relative w-full ${className}`}>
        <Chart values={values} numbers={numbers} labels={labels} format={format} />
      </div>
      {labels?.length > 1 && (
        <div aria-hidden="true" className="mt-1.5 flex justify-between gap-2 text-xs text-muted">
          <span className="truncate">{labels[0]}</span>
          <span className="truncate">{labels.at(-1)}</span>
        </div>
      )}
    </div>
  );
}

function Line({ values, numbers }) {
  const low = Math.min(...numbers);
  const span = Math.max(...numbers) - low;
  // 6% kept clear above and below, so the line's own thickness isn't cut off; a flat line runs through the middle.
  const y = (v) => (span ? 94 - ((v - low) / span) * 88 : 50);
  const x = (i) => (i / (values.length - 1)) * 100;
  const runs = [];
  let run = null;
  values.forEach((v, i) => {
    if (!isNumber(v)) { run = null; return; }
    if (!run) runs.push(run = []);
    run.push([x(i), y(v)]);
  });
  const path = (points) => points.map(([px, py], i) => `${i ? 'L' : 'M'}${px.toFixed(2)} ${py.toFixed(2)}`).join('');
  const [endX, endY] = runs.at(-1).at(-1);
  return (
    <>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible text-accent">
        {runs.map((points) => (
          <g key={points[0][0]}>
            <path d={`${path(points)}L${points.at(-1)[0].toFixed(2)} 100L${points[0][0].toFixed(2)} 100Z`} fill="currentColor" opacity="0.12" />
            <path d={path(points)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        ))}
      </svg>
      {/* The latest point: drawn outside the stretched picture, so it stays round. */}
      <span aria-hidden="true" className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-surface" style={{ left: `${endX}%`, top: `${endY}%` }} />
    </>
  );
}

function Bars({ values, numbers, labels, format }) {
  const top = Math.max(0, ...numbers);
  const bottom = Math.min(0, ...numbers);
  const span = top - bottom || 1;
  const zero = (-bottom / span) * 100;
  return (
    <div aria-hidden="true" className="flex h-full items-stretch gap-1.5">
      {values.map((v, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <span key={i} className="relative min-w-0 flex-1" title={isNumber(v) ? `${labels?.[i] ? `${labels[i]}: ` : ''}${format(v)}` : undefined}>
          {isNumber(v) && (
            <span
              className={`absolute inset-x-0 min-h-0.5 rounded-[3px] transition-[height,bottom] duration-[400ms] ease-[cubic-bezier(.4,0,.2,1)] motion-reduce:transition-none ${i === values.length - 1 ? 'bg-accent' : 'bg-accent/35'}`}
              style={{
                bottom: `${v < 0 ? zero - (-v / span) * 100 : zero}%`,
                height: `${(Math.abs(v) / span) * 100}%`,
              }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
