import { Check, ChevronRight } from 'lucide-react';
import Section from './Section.js';

/** The most steps a task may take from the companion page: open it, do it, confirm it. */
export const MAX_STEPS = 3;

/**
 * Tasks that need more than MAX_STEPS steps. A task says how many it takes with `steps` (a number,
 * or a list of the steps); a project's tests can call this so the rule holds as tasks are added.
 */
export function tasksOverLimit(tasks = []) {
  return tasks.filter((t) => stepCount(t) > MAX_STEPS);
}

const warned = new Set();
const stepCount = (t) => (Array.isArray(t.steps) ? t.steps.length : Number(t.steps) || 1);

/**
 * My tasks: what this person should do now, each one button away.
 *
 * @param {Array}  tasks  [{ id, label, description?, count?, done?, href?, onClick?, icon?, steps? }].
 *                        A task with `href` is a link (rendered with `linkAs`), else a button.
 *                        `count` shows as a number on it ("4" ratings to confirm).
 * @param {elementType} [linkAs]  The link component, e.g. Inertia's Link (default <a>)
 * @param {string} [title]        Default "My tasks"
 * @param {string} [emptyText]    When there is nothing to do
 * In development it warns about tasks over MAX_STEPS steps.
 */
export default function TaskList({ tasks = [], linkAs: LinkAs = 'a', title = 'My tasks', emptyText = "You're all caught up.", level, bare = false }) {
  if (typeof process !== 'undefined' && process.env?.NODE_ENV !== 'production') {
    for (const t of tasksOverLimit(tasks).filter((x) => !warned.has(x.id) && warned.add(x.id))) console.warn(`[@okjt/companion] "${t.label}" takes ${stepCount(t)} steps; tasks should take at most ${MAX_STEPS}.`);
  }
  const open = tasks.filter((t) => !t.done);
  const done = tasks.filter((t) => t.done);

  return (
    <Section title={title} level={level} bare={bare} data-companion="tasks"
      actions={tasks.length > 0 && <span className="text-sm text-tone-600">{open.length ? `${open.length} to do` : 'All done'}</span>}>
      {open.length === 0 && <p className="text-tone-600">{emptyText}</p>}
      <ul className="flex flex-col gap-2 p-0 list-none">
        {open.map((t) => {
          const Icon = t.icon;
          const body = (
            <>
              {Icon && <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent"><Icon className="h-5 w-5" aria-hidden="true" /></span>}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{t.label}</span>
                {t.description && <span className="block text-sm text-tone-600">{t.description}</span>}
              </span>
              {t.count != null && <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-[color:var(--color-on-accent,#ffffff)] tabular-nums">{t.count}</span>}
              <ChevronRight className="h-5 w-5 shrink-0 text-tone-500" aria-hidden="true" />
            </>
          );
          const cls = 'flex w-full min-h-14 items-center gap-3 rounded-xl border border-tone-100 px-3 py-2 text-left transition-colors hover:bg-tone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40';
          return (
            <li key={t.id}>
              {t.href
                ? <LinkAs href={t.href} className={cls}>{body}</LinkAs>
                : <button type="button" onClick={t.onClick} className={cls}>{body}</button>}
            </li>
          );
        })}
      </ul>
      {done.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1 p-0 list-none text-sm text-tone-600" aria-label="Done">
          {done.map((t) => <li key={t.id} className="flex items-center gap-2"><Check className="h-4 w-4 text-accent" aria-hidden="true" /><span>{t.label}</span><span className="sr-only">(done)</span></li>)}
        </ul>
      )}
    </Section>
  );
}
