/**
 * CompanionPage: the page people land on, which already knows who they are, so every task is at
 * most three steps away (the idea of Naoa's live invitation). Pass the blocks you use:
 *
 *   <CompanionPage
 *     nowNext={<NowNext items={schedule} />}
 *     tasks={<TaskList tasks={tasks} />}
 *     quickActions={<QuickActions actions={actions} />}
 *     notices={<Notices notices={notices} />}
 *     info={<InfoCentre sections={info} />} />
 *
 * Phones: one column, in that order (also the reading order for screen readers). Laptops: now and
 * next, tasks and the information on the left; quick actions and notices on the right.
 *
 * @param {node} [title]  An h1, for a page without its own (a dashboard's hero has one)
 * @param {node} [intro]  A line under it
 */
export default function CompanionPage({ title, intro, nowNext, tasks, quickActions, notices, info, className = '' }) {
  const cell = (area, node) => node && <div className={`min-w-0 ${area}`}>{node}</div>;
  return (
    <div data-companion-page className={className}>
      {title && <h1 className="text-2xl font-semibold text-ink">{title}</h1>}
      {intro && <p className="mt-1 text-tone-600">{intro}</p>}
      <div className={`${title || intro ? 'mt-5 ' : ''}grid items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:[grid-template-areas:'now_qa'_'tasks_notices'_'info_notices']`}>
        {cell('lg:[grid-area:now]', nowNext)}
        {cell('lg:[grid-area:tasks]', tasks)}
        {cell('lg:[grid-area:qa]', quickActions)}
        {cell('lg:[grid-area:notices]', notices)}
        {cell('lg:[grid-area:info]', info)}
      </div>
    </div>
  );
}
