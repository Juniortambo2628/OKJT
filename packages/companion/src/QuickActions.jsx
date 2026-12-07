import { useState } from 'react';
import { Modal } from '@okjt/ui';

/**
 * Quick actions: a few tiles; each opens one shared dialog on its own tab, so moving between
 * them is one tap (Naoa's GuestQuickActions, as tiles on the page instead of a floating menu).
 * A tile with `href` is a plain link instead.
 *
 * @param {Array}  actions  [{ id, label, icon?, description?, content? | render?(), href? }]
 * @param {string} [title]  Default "Quick actions" (also the dialog's name)
 * @param {elementType} [linkAs]  The link component (default <a>)
 */
export default function QuickActions({ actions = [], title = 'Quick actions', linkAs: LinkAs = 'a', level = 2 }) {
  const [open, setOpen] = useState(null);
  const tabs = actions.filter((a) => !a.href).map((a) => ({ id: a.id, label: a.label, icon: a.icon }));
  const Heading = level === 3 ? 'h3' : 'h2';
  const tile = 'flex min-h-24 flex-col items-start justify-between gap-2 rounded-2xl border border-tone-100 bg-surface p-4 text-left shadow-sm transition-colors hover:bg-tone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40';

  return (
    <nav aria-label={title} data-companion="quick-actions">
      <Heading className="sr-only">{title}</Heading>
      <ul className="grid grid-cols-2 gap-3 p-0 list-none">
        {actions.map((a) => {
          const Icon = a.icon;
          const inner = (
            <>
              {Icon && <Icon className="h-6 w-6 text-accent" aria-hidden="true" />}
              <span>
                <span className="block font-semibold text-ink">{a.label}</span>
                {a.description && <span className="block text-sm text-tone-600">{a.description}</span>}
              </span>
            </>
          );
          return (
            <li key={a.id}>
              {a.href
                ? <LinkAs href={a.href} className={tile}>{inner}</LinkAs>
                : <button type="button" className={`${tile} w-full`} aria-haspopup="dialog" onClick={() => setOpen(a.id)}>{inner}</button>}
            </li>
          );
        })}
      </ul>
      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        title={title}
        tabs={tabs}
        activeTab={open ?? undefined}
        onTabChange={setOpen}
        maxWidth="2xl"
        fixedHeight
        sheet
      >
        {(id) => {
          const a = actions.find((x) => x.id === id);
          return a ? (a.render ? a.render() : a.content) : null;
        }}
      </Modal>
    </nav>
  );
}
