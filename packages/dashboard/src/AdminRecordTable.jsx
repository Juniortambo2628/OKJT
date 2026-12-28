import { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { Button, Modal, labelCase } from '@okjt/ui';
import useBeforePaint from './useBeforePaint.js';

const cx = (...parts) => parts.filter(Boolean).join(' ');
const valueOf = (column, row) => (column.render ? column.render(row) : row[column.id]);
const isBlank = (value) => value === null || value === undefined || value === '' || value === false;

// `dropColumns`: the least the row's name is left with, and what a column with no width takes (rem).
const NAME_REM = 14;
const OTHER_REM = 8;

/**
 * The columns that fit a card of this width (rem; null: not measured, so all
 * of them). Each takes its `width` and the name what is left; when that is too
 * little the last columns go. The `phone` ones, which matter at a glance, stay.
 */
export function columnsThatFit(columns, width) {
  if (!width) return columns;
  const name = columns.find((c) => c.primary) || columns[0];
  const rest = columns.filter((c) => c !== name && !c.detailOnly);
  const kept = new Set([name]);
  let room = width - NAME_REM;
  for (const c of [...rest.filter((r) => r.phone), ...rest.filter((r) => !r.phone)]) {
    const size = parseFloat(c.width) || OTHER_REM;
    if (!c.phone && size > room) break;
    kept.add(c);
    room -= size;
  }
  return columns.filter((c) => kept.has(c));
}

/** The width of an element, in rem, while `on`. */
function useWidth(ref, on) {
  const [width, setWidth] = useState(null);
  useBeforePaint(() => {
    if (!on || !ref.current || typeof ResizeObserver === 'undefined') return undefined;
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    setWidth(ref.current.clientWidth / rem);
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width / rem));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, on]);
  return width;
}

/**
 * AdminRecordTable: a compact table that always fits its card. It never scrolls
 * sideways: it shows the columns that matter, and "More" on each row opens a
 * dialog with everything about it. The head stays in view while the rows scroll.
 *
 * It has no buttons of its own for a row. Picking a row (`selectedId`,
 * `onSelect`) hands it to the page, which puts the row's actions on the shared
 * floating toolbar (AdminPageLayout's `selection`; see useRowSelection).
 *
 *   <AdminRecordTable label="Places" rows={places} selectedId={id} onSelect={setId}
 *     detailTitle={(p) => p.name}
 *     columns={[
 *       { id: 'name', label: 'Place', primary: true },
 *       { id: 'status', label: 'Status', width: '9rem', phone: true, render: (p) => <Badge tone="ok">Chosen</Badge> },
 *       { id: 'added', label: 'Added', width: '10rem' },
 *       { id: 'note', label: 'Note', detailOnly: true },
 *     ]} />
 *
 * @param {Array}  columns  { id, label, render?(row), width?, align?: 'right', primary?, phone?, detailOnly?, detail?(row) }
 *   `primary` names the row (default: the first column). On narrow cards only it and the `phone`
 *   columns show. `detailOnly` shows in the dialog alone; `detail` draws the value differently there.
 * @param {Array}    rows
 * @param {string}   label          Names the table for screen readers
 * @param {Function} [rowId]        (row) => id (default row.id)
 * @param {any}      [selectedId]   The picked row
 * @param {Function} [onSelect]     (id | null): picking the picked row again lets it go. Without it rows can't be picked.
 * @param {Function|string} [detailTitle]  The dialog's title (default: the primary column)
 * @param {Function} [detail]       (row) => more to show in the dialog, under the values
 * @param {boolean}  [details=true] Whether rows have "More"
 * @param {boolean}  [dropColumns=false]  Leave the last columns to "More" when the card is too narrow for
 *   them, so the row's name keeps at least 14rem. Give the columns a `width` in rem.
 * @param {ReactNode} [empty]       Shown instead of the table without rows
 */
export default function AdminRecordTable({
  columns, rows, label, rowId = (row) => row.id, selectedId = null, onSelect = null,
  detailTitle = null, detail = null, details = true, dropColumns = false, empty = null,
}) {
  const [openId, setOpenId] = useState(null);
  const card = useRef(null);
  const width = useWidth(card, dropColumns && rows.length > 0);
  if (!rows.length) return empty;

  const primary = columns.find((c) => c.primary) || columns[0];
  const shown = columnsThatFit(columns, width).filter((c) => !c.detailOnly);
  const open = rows.find((row) => rowId(row) === openId);
  const titleOf = (row) => (typeof detailTitle === 'function' ? detailTitle(row) : detailTitle || valueOf(primary, row));
  const nameOf = (row) => { const t = titleOf(row); return typeof t === 'string' ? t : 'this row'; };
  // Hidden on narrow cards (a container query: the card's width, not the screen's).
  const narrow = (c) => c !== primary && !c.phone && 'hidden @xl:table-cell';

  return (
    <div ref={card} className="@container">
      <table className="w-full table-fixed border-separate border-spacing-0 text-left text-sm" aria-label={label}>
        <thead>
          <tr>
            {shown.map((c) => (
              <th
                key={c.id}
                scope="col"
                style={c.width ? { width: c.width } : undefined}
                className={cx('sticky top-0 z-10 truncate border-b border-tone-100 bg-surface px-4 py-2.5 text-xs font-semibold text-tone-500 first:pl-5', c.align === 'right' && 'text-right', narrow(c))}
              >
                {labelCase(c.label)}
              </th>
            ))}
            {details && <th scope="col" className="sticky top-0 z-10 w-14 border-b border-tone-100 bg-surface"><span className="sr-only">More</span></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = rowId(row);
            const picked = selectedId !== null && id === selectedId;
            const pick = onSelect ? () => onSelect(picked ? null : id) : undefined;
            return (
              <tr
                key={id}
                data-picked={picked || undefined}
                // The whole row picks it with a mouse; the button in the first cell is the keyboard's way.
                onClick={pick ? (e) => { if (!e.target.closest('a, button, input, select, textarea, label')) pick(); } : undefined}
                className={cx('transition-colors', pick && 'cursor-pointer', picked ? 'bg-accent/10' : pick && 'hover:bg-contrast/[0.03]')}
              >
                {shown.map((c) => (
                  <td
                    key={c.id}
                    className={cx('border-b border-tone-100 px-4 py-2.5 align-middle text-body first:pl-5', c === primary && picked && 'shadow-[inset_2px_0_0_var(--color-accent)]', c.align === 'right' && 'text-right tabular-nums', narrow(c))}
                  >
                    {c === primary && pick ? (
                      <button type="button" aria-pressed={picked} onClick={pick} className="block w-full min-w-0 truncate rounded text-left font-semibold text-ink">
                        {valueOf(c, row)}
                      </button>
                    ) : (
                      <div className={cx('min-w-0 truncate', c === primary && 'font-semibold text-ink')}>{valueOf(c, row)}</div>
                    )}
                  </td>
                ))}
                {details && (
                  <td className="border-b border-tone-100 px-2 py-1.5 text-right">
                    <button
                      type="button"
                      onClick={() => setOpenId(id)}
                      aria-haspopup="dialog"
                      aria-label={`More about ${nameOf(row)}`}
                      title="More"
                      className="inline-grid h-9 w-9 place-items-center rounded-full text-tone-500 transition-colors hover:bg-contrast/5 hover:text-ink"
                    >
                      <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>

      <Modal
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open ? titleOf(open) : ''}
        maxWidth="2xl"
        sheet
        footer={<Button onClick={() => setOpenId(null)}>Close</Button>}
      >
        {open && (
          <>
            <dl className="divide-y divide-tone-100">
              {columns.filter((c) => c !== primary || detailTitle).map((c) => {
                const value = c.detail ? c.detail(open) : valueOf(c, open);
                return isBlank(value) ? null : (
                  <div key={c.id} className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
                    <dt className="text-sm text-tone-500">{labelCase(c.label)}</dt>
                    <dd className="min-w-0 text-sm text-ink [overflow-wrap:anywhere]">{value}</dd>
                  </div>
                );
              })}
            </dl>
            {detail && <div className="mt-4">{detail(open)}</div>}
          </>
        )}
      </Modal>
    </div>
  );
}

/**
 * The picked row of a page's table, and the toolbar's `selection` for it:
 *
 *   const pick = useRowSelection(places, (p) => ({ label: p.name, actions: [{ id: 'choose', label: 'Choose', icon: Check, onClick: () => choose(p) }] }));
 *   <AdminPageLayout selection={pick.selection} …><AdminRecordTable {...pick.table} rows={places} … />
 *
 * A row that goes away (deleted, filtered out, another section) is let go.
 */
export function useRowSelection(rows, describe, { rowId = (row) => row.id } = {}) {
  const [id, setId] = useState(null);
  const row = id === null ? undefined : rows.find((r) => rowId(r) === id);
  useEffect(() => { if (id !== null && !row) setId(null); }, [id, row]);
  const clear = () => setId(null);
  return {
    row,
    clear,
    table: { selectedId: row ? id : null, onSelect: setId, rowId },
    selection: row ? { onClear: clear, ...describe(row) } : null,
  };
}
