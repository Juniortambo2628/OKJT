import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { EmptyState, QueryError, useAdminAction, useUnsavedChangesGuard } from '@okjt/dashboard';
import { labelCase } from '@okjt/ui';
import api, { unwrap } from '../lib/api';
import { Field } from './fields';
import { Page } from './parts';
import { CATALOGUE, FIELDS, OWN_PAGE } from './settingsCatalogue';

const humanise = (key) => key.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
const asBool = (v) => ['1', 'true', 'on'].includes(String(v).toLowerCase());
const WIDE = ['rich', 'textarea', 'media', 'image', 'lines', 'faq'];

/** How a setting is stored when it doesn't exist yet. */
const storedType = (field) => ({ switch: 'boolean', image: 'image', media: 'media', rich: 'rich', textarea: 'textarea', lines: 'textarea', faq: 'textarea' }[field.type] ?? 'text');

/** A field for a setting the catalogue doesn't know (added later by a migration): best guess from what it holds. */
function guessField(setting) {
  const label = humanise(setting.key);
  const value = setting.value ?? '';
  if (setting.type === 'boolean') return { key: setting.key, label, type: 'switch' };
  if (setting.type === 'image') return { key: setting.key, label, type: 'image' };
  if (setting.type === 'media' || setting.type === 'video') return { key: setting.key, label, type: 'media' };
  if (['html', 'rich', 'rich-text'].includes(setting.type)) return { key: setting.key, label, type: 'rich' };
  if (setting.type === 'textarea' || value.length > 90) return { key: setting.key, label, type: 'textarea', rows: 4 };
  return { key: setting.key, label, type: 'text' };
}

/**
 * /admin/settings: the words, pictures and switches the website reads, in
 * groups by where they appear (settingsCatalogue.js), each with a plain
 * label and a hint, and lists edited row by row rather than as code. What's
 * typed in one group stays while you look at another, and is saved together.
 */
export default function Settings() {
  const query = useQuery({ queryKey: ['/settings'], queryFn: () => api.get('/settings').then((res) => res.data) });
  // Every stored setting by key, whatever group the API keeps it in.
  const stored = useMemo(() => Object.fromEntries(Object.values(query.data ?? {}).flatMap((items) => (unwrap(items) ?? []).map((s) => [s.key, s]))), [query.data]);
  const groups = useMemo(() => {
    const other = Object.values(stored).filter((s) => !FIELDS[s.key] && !OWN_PAGE.includes(s.key)).map(guessField);
    return [
      ...CATALOGUE,
      ...(other.length ? [{ id: 'other', title: 'Other', description: 'Settings without a place above yet.', sections: [{ fields: other }] }] : []),
    ];
  }, [stored]);

  const [draft, setDraft] = useState({});
  const dirty = Object.keys(draft).length > 0;
  useUnsavedChangesGuard(dirty);

  const save = useAdminAction(
    () => api.put('/settings/batch', {
      settings: Object.entries(draft).map(([key, value]) => {
        const field = FIELDS[key] ?? {};
        const original = stored[key];
        return { key, value: typeof value === 'boolean' ? (value ? '1' : '0') : String(value ?? ''), type: original?.type ?? storedType(field), group: original?.group ?? field.store ?? 'general' };
      }),
    }),
    { success: 'Settings saved. The website shows them now.', invalidate: [['/settings'], ['/site-settings/maintenance']], onSuccess: () => setDraft({}) },
  );

  const fieldsOf = (g) => g.sections.flatMap((s) => s.fields);
  const changed = Object.keys(draft).length;
  const valueOf = (field) => {
    const raw = field.key in draft ? draft[field.key] : stored[field.key]?.value ?? '';
    return field.type === 'switch' ? (typeof raw === 'boolean' ? raw : asBool(raw)) : raw;
  };

  return (
    <Page
      // The groups depend on what is stored: once it is here the page starts afresh, on the one the address asks for.
      key={query.data ? 'ready' : 'loading'}
      title="Site Settings"
      description="The words, pictures and switches the website reads."
      stats={query.data && [{ label: 'Groups', value: groups.length }, { label: 'Settings', value: groups.reduce((n, g) => n + fieldsOf(g).length, 0) }, { label: 'Not saved yet', value: changed }]}
      actions={[{ id: 'save', label: dirty ? 'Save Changes' : 'Saved', icon: Save, onClick: () => save.run(), disabled: !dirty || save.pending, loading: save.pending, variant: 'secondary' }]}
      sections={!query.data ? [{ id: 'loading', label: 'Settings', render: () => (query.isError ? <QueryError what="the settings" onRetry={query.refetch} error={query.error} /> : <EmptyState loading />) }] : groups.map((g) => ({
        id: g.id,
        label: labelCase(g.title),
        description: g.description,
        dot: fieldsOf(g).some((f) => f.key in draft),
        render: () => g.sections.map((section, i) => (
          <section key={section.title ?? i} className={i ? 'mt-8 border-t border-line pt-6' : ''}>
            {section.title && <h3 className="text-base font-medium text-ink">{labelCase(section.title)}</h3>}
            {section.description && <p className="mt-1 text-sm text-tone-500">{section.description}</p>}
            <div className={`grid grid-cols-1 gap-5 md:grid-cols-2 ${section.title || section.description ? 'mt-4' : ''}`}>
              {section.fields.map((field) => (
                <div key={field.key} className={WIDE.includes(field.type) ? 'md:col-span-2' : ''}>
                  <Field field={field} value={valueOf(field)} onChange={(v) => setDraft((d) => ({ ...d, [field.key]: v }))} />
                </div>
              ))}
            </div>
          </section>
        )),
      }))}
    />
  );
}
