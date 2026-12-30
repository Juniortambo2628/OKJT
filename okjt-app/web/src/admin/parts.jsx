import { useEffect, useRef } from 'react';
import { AdminPageHero, AdminPageLayout, AdminSummaryCards, TwoPaneDialog } from '@okjt/dashboard';
import { Button, labelCase } from '@okjt/ui';

/**
 * A dashboard page, as in Mkreativity (Kevin, 23 December 2026): the title
 * and its figures in one row, then one card that fits the screen, with the
 * page's sections beside it (chips on a phone). Every action, the page's and
 * the picked row's, is on the floating bar.
 *
 * @param {Array} [stats]     [{ label, value }]
 * @param {Array} [figures]   the same as cards with charts, above the page's card and beside its
 *                            sections: also { hint, chart, contrast } (a page about its figures)
 * @param {Array} sections    the kit's sections; `flush` for a table
 * @param {ReactNode} [children]  the page's dialogs
 */
export function Page({ title, breadcrumb = title, description, stats, figures, sections, children, ...rest }) {
  return (
    <>
      <AdminPageLayout
        compact
        hero={<AdminPageHero title={title} breadcrumb={breadcrumb} description={description} />}
        summary={stats && <AdminSummaryCards variant="stats" cards={stats} />}
        sections={sections}
        sectionsTitle={title}
        {...rest}
      >
        {figures && <AdminSummaryCards variant="plain" countUp columns={figures.length} cards={figures} />}
      </AdminPageLayout>
      {children}
    </>
  );
}

/** A label and value row list, for short facts. */
export function Rows({ items, empty }) {
  if (!items.length) return <p className="py-10 text-center text-sm text-tone-500">{empty}</p>;
  return (
    <ol className="divide-y divide-line text-sm">
      {items.map(({ key, name, value }) => (
        <li key={key} className="flex items-center justify-between gap-4 py-3">
          <span className="min-w-0 truncate text-body">{name}</span>
          <span className="shrink-0 tabular-nums text-soft">{value}</span>
        </li>
      ))}
    </ol>
  );
}

/** A two-sided dialog: its sections on the left (a row on a phone), one at a time on the right. */
export function Sided({ title, subtitle, sections, active, onSelect, onClose, footer }) {
  const current = sections.find((s) => s.id === active) ?? sections[0];
  return (
    <TwoPaneDialog open title={title} subtitle={subtitle} sections={sections.map(({ id, label, hint }) => ({ id, label: labelCase(label), hint }))}
      active={current.id} onSelect={onSelect} onClose={onClose} footer={footer}>
      {current.content}
    </TwoPaneDialog>
  );
}

/** The dialog's filled button. */
export function SaveButton({ children = 'Save', pending, ...rest }) {
  return <Button variant="secondary" loading={pending} {...rest}>{children}</Button>;
}

/** Escape closes what is on top only, not the dialog it was opened from. */
export function useEscape(open, onClose) {
  const latest = useRef(onClose);
  latest.current = onClose;
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); latest.current(); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [open]);
}
