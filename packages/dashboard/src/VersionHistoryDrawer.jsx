import { useState } from 'react';
import { motion } from 'framer-motion';
import { useInfiniteQuery, useQueryClient } from '@tanstack/react-query';
import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { History, X, RotateCcw, Undo2, Globe2 } from 'lucide-react';
import { DIALOG, Overlay, Button, Spinner, SegmentedControl, confirmAction, notifyError, notifySuccess, usePermissions, labelCase } from '@okjt/ui';
import { CollaboratorAvatar } from './CollaboratorAvatars.js';
import { useComponentDefaults, useDashboard } from './DashboardProvider.js';
import { useModules } from './modules.js';

const ACTION_WORDS = { created: 'added', updated: 'edited', deleted: 'deleted', restored: 'restored' };

const dayLabel = (date) => (isToday(date) ? 'Today' : isYesterday(date) ? 'Yesterday' : format(date, 'EEEE, d MMM yyyy'));

/** Field names as people say them: "venue_address" -> "Venue address". */
const fieldLabel = (field) => field.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());

function Change({ change }) {
  return (
    <li className="text-xs text-tone-600 break-words">
      <span className="font-medium text-tone-700">{fieldLabel(change.field)}: </span>
      {change.before !== null && <del className="text-tone-400 decoration-red-300">{change.before}</del>}
      {change.before !== null && ' → '}
      <span className="text-tone-800">{change.after ?? '—'}</span>
    </li>
  );
}

function Entry({ revision, batchSize, showModule, onRestore, restoring, canRestore, canUndo }) {
  const { anonymousName } = useDashboard();
  const { moduleByKey } = useModules();
  const who = revision.user || { id: 0, name: anonymousName };
  const when = new Date(revision.updated_at || revision.created_at);
  const moduleLabel = moduleByKey(revision.module)?.label || revision.module;
  return (
    <li className="flex gap-3 py-3">
      <CollaboratorAvatar person={who} size="sm" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-sm text-tone-700 leading-snug">
          <span className="font-medium text-tone-900">{who.name}</span> {ACTION_WORDS[revision.action] || revision.action}{' '}
          <span className="font-medium text-tone-900">{revision.subject_label || revision.subject_type}</span>
        </p>
        <p className="text-[length:max(11px,var(--okjt-min-text,0px))] text-tone-500 flex flex-wrap gap-x-2">
          <span title={format(when, 'PPpp')}>{formatDistanceToNow(when, { addSuffix: true })}</span>
          {showModule && <span className="px-1.5 rounded bg-tone-100 text-tone-600">{moduleLabel}</span>}
        </p>
        {revision.changes?.length > 0 && (
          <ul className="space-y-0.5 pt-0.5">
            {revision.changes.slice(0, 4).map((change) => <Change key={change.field} change={change} />)}
            {revision.changes.length > 4 && <li className="text-[length:max(11px,var(--okjt-min-text,0px))] text-tone-400">+{revision.changes.length - 4} more fields</li>}
          </ul>
        )}
        {canRestore && revision.restorable && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {canUndo && revision.undoable && (
              <Button size="sm" icon={Undo2} disabled={restoring} onClick={() => onRestore(revision, 'undo')}>Undo this change</Button>
            )}
            <Button size="sm" icon={RotateCcw} disabled={restoring} onClick={() => onRestore(revision)}>
              {revision.action === 'deleted' ? 'Restore deleted item' : 'Restore this version'}
            </Button>
            {batchSize > 1 && (
              <Button size="sm" disabled={restoring} onClick={() => onRestore(revision, 'batch')}>
                Restore whole save ({batchSize})
              </Button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

/**
 * Version history (opened from the header): every change to the current
 * page's data — or all pages — with who made it, and one-click restore.
 *
 * `undo` adds "Undo this change" to each edit: only the fields it changed go
 * back, and later edits to the others stay. Off by default; for a whole
 * project, componentDefaults.VersionHistory = { undo: true } (laravel-kit 0.75).
 */
export default function VersionHistoryDrawer(ownProps) {
  const { module, onClose, onRestored, undo = false } = useComponentDefaults('VersionHistory', ownProps);
  const queryClient = useQueryClient();
  const [scope, setScope] = useState(module ? 'page' : 'all');
  const [restoring, setRestoring] = useState(false);
  const { canEdit } = usePermissions();
  const { api } = useDashboard();
  const { moduleByKey } = useModules();
  const filterModule = scope === 'page' ? module : null;
  const moduleLabel = moduleByKey(module)?.label;

  const query = useInfiniteQuery({
    queryKey: ['revisions', filterModule],
    queryFn: async ({ pageParam }) => (await api.get('/revisions', { params: { module: filterModule || undefined, page: pageParam } })).data,
    initialPageParam: 1,
    getNextPageParam: (last) => (last && last.current_page < last.last_page ? last.current_page + 1 : undefined),
    staleTime: 0,
  });
  const revisions = query.data?.pages.flatMap((p) => p?.data || []) || [];
  const batchSizes = revisions.reduce((acc, r) => ({ ...acc, [r.batch]: (acc[r.batch] || 0) + 1 }), {});

  /** @param {'batch'|'undo'} [how] - everything saved with it, or only taking back this change; otherwise this version */
  const restore = async (revision, how) => {
    const wholeBatch = how === 'batch';
    const undoing = how === 'undo';
    const ok = await confirmAction(undoing ? {
      title: 'Undo this change?',
      message: `What this change did to "${revision.subject_label}" goes back to how it was before. Later changes to its other details stay. This version is kept in the history, so you can bring it back.`,
      confirmLabel: 'Undo',
      tone: 'default',
    } : {
      title: wholeBatch ? 'Restore the whole save?' : 'Restore this version?',
      message: wholeBatch
        ? `Every change saved together with "${revision.subject_label}" goes back to how it was then. You can undo this from the history too.`
        : `"${revision.subject_label}" goes back to this version. Your current version stays in the history, so you can undo this.`,
      confirmLabel: 'Restore',
    });
    if (!ok) return;
    setRestoring(true);
    try {
      const res = await api.post(`/revisions/${revision.id}/restore`, undoing ? { undo: true } : { batch: wholeBatch });
      notifySuccess(undoing ? 'Change undone' : res.data?.restored > 1 ? `${res.data.restored} changes restored` : 'Version restored');
      await queryClient.invalidateQueries();
      onRestored?.();
    } catch (err) {
      notifyError(err, undoing ? 'Could not undo this change' : 'Could not restore this version');
    } finally {
      setRestoring(false);
    }
  };

  let lastDay = null;

  return (
    <Overlay onClose={onClose} className="flex justify-end" backdropClassName="bg-[rgb(0_0_0/0.3)]" zIndex={90}>
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Version history"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 32, stiffness: 300 }}
        onClick={(e) => e.stopPropagation()}
        className="okjt-dialog h-full w-full max-w-md bg-surface font-sans text-body flex flex-col"
      >
        <div className="shrink-0 px-5 pb-3 pt-5 space-y-3">
          <div className="flex items-center gap-3">
            <span className={DIALOG.icon}><History className="w-4 h-4" aria-hidden="true" /></span>
            <h2 className={`${DIALOG.title} flex-1`}>Version history</h2>
            <button type="button" onClick={onClose} aria-label="Close version history" className={DIALOG.round}>
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          {module && (
            <SegmentedControl
              size="sm"
              fullWidth
              aria-label="Show changes for"
              value={scope}
              onChange={setScope}
              options={[
                { value: 'page', label: moduleLabel || 'This page' },
                { value: 'all', label: 'All pages', icon: Globe2 },
              ]}
            />
          )}
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto px-5">
          {query.isLoading ? (
            <div className="py-10 flex justify-center"><Spinner /></div>
          ) : query.isError ? (
            <p className="py-10 text-center text-sm text-tone-500">Couldn&apos;t load the history. Try again in a moment.</p>
          ) : revisions.length === 0 ? (
            <div className="py-12 text-center space-y-1">
              <History className="w-10 h-10 mx-auto text-tone-200" />
              <p className="text-sm text-tone-500">No changes recorded {scope === 'page' ? 'on this page ' : ''}yet.</p>
              <p className="text-xs text-tone-400">Every save from now on can be restored here.</p>
            </div>
          ) : (
            <ul>
              {revisions.map((revision) => {
                const day = dayLabel(new Date(revision.updated_at || revision.created_at));
                const header = day !== lastDay ? day : null;
                lastDay = day;
                return (
                  <li key={revision.id}>
                    {header && <h3 className="sticky top-0 z-10 bg-surface/95 backdrop-blur pt-3 pb-1 text-[length:max(12px,var(--okjt-min-text,0px))] leading-[0.6875lh] font-bold text-tone-500">{labelCase(header)}</h3>}
                    <ul className="divide-y divide-tone-100">
                      <Entry
                        revision={revision}
                        batchSize={batchSizes[revision.batch] || 1}
                        showModule={scope === 'all'}
                        onRestore={restore}
                        restoring={restoring}
                        canRestore={canEdit}
                        canUndo={undo}
                      />
                    </ul>
                  </li>
                );
              })}
            </ul>
          )}
          {query.hasNextPage && (
            <div className="py-4 flex justify-center">
              <Button size="sm" loading={query.isFetchingNextPage} onClick={() => query.fetchNextPage()}>Load older changes</Button>
            </div>
          )}
        </div>
      </motion.aside>
    </Overlay>
  );
}
