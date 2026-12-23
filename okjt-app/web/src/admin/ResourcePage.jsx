import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CheckCircle2, CircleSlash, ExternalLink, Layers, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdminPagination, AdminRecordTable, EmptyState, QueryError, useAdminAction, useFilteredItems, useRowSelection, useSearch } from '@okjt/dashboard';
import { Badge, Button, labelCase } from '@okjt/ui';
import api, { errorMessage, unwrap } from '../lib/api';
import { mediaUrl } from '../lib/media';
import { clip, strip } from '../lib/text';
import { Field } from './fields';
import { Page, SaveButton, Sided } from './parts';

const PAGE_SIZE = 25;
const day = (value) => (value ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '');
const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

/** The form's parts: the resource's own (`parts`), or everything in one. */
const partsOf = (resource) => {
  if (!resource.parts) return [{ id: 'details', label: 'Details', fields: resource.fields }];
  const placed = new Set(resource.parts.flatMap((p) => p.keys));
  return resource.parts.map((part, i) => ({
    ...part,
    // A field nobody placed shows in the first part, so none can go missing.
    fields: [...part.keys.map((k) => resource.fields.find((f) => f.key === k)), ...(i ? [] : resource.fields.filter((f) => !placed.has(f.key)))].filter(Boolean),
  }));
};

/** The form for one record: a part at a time. What's typed stays while you look at another. */
function Editor({ resource, record, onClose }) {
  const isNew = !record.id;
  const parts = partsOf(resource);
  const [form, setForm] = useState(() => ({ ...resource.initial, ...record }));
  const [active, setActive] = useState(parts[0].id);
  const [error, setError] = useState('');
  const pillars = useQuery({
    queryKey: ['/pillars'],
    queryFn: () => api.get('/pillars').then((res) => unwrap(res.data)),
    enabled: resource.fields.some((f) => f.type === 'pillar'),
  });
  const partWith = (key) => parts.find((p) => p.fields.some((f) => f.key === key))?.id;
  const wrong = (message, key) => { setError(message); if (partWith(key)) setActive(partWith(key)); };
  const save = useAdminAction(
    (values) => (isNew ? api.post(resource.endpoint, values) : api.put(`${resource.endpoint}/${record.id}`, values)),
    {
      success: isNew ? `The ${resource.noun} was added` : 'Changes saved',
      error: false,
      invalidate: [[resource.endpoint], ['admin', resource.endpoint]],
      onSuccess: onClose,
      // The part with what the server turned down opens.
      onError: (err) => wrong(errorMessage(err), Object.keys(err?.response?.data?.errors ?? {})[0]?.split('.')[0]),
    },
  );

  const submit = (e) => {
    e?.preventDefault();
    const missing = resource.fields.find((f) => f.required && isEmpty(form[f.key]));
    if (missing) return wrong(`${missing.label} is needed.`, missing.key);
    if (isNew && resource.fields.some((f) => f.type === 'password') && !form.password) return wrong('Give them a password of at least 8 characters.', 'password');
    setError('');
    const values = { ...form };
    for (const key of ['id', 'slug', 'created_at', 'updated_at', 'pillar', 'services', 'user']) delete values[key];
    if (!values.password) delete values.password;
    return save.run(values);
  };

  const index = parts.findIndex((p) => p.id === active);
  const next = parts[index + 1];
  return (
    <Sided
      title={isNew ? `New ${resource.noun}` : resource.row(record).title || `Edit ${resource.noun}`}
      subtitle={labelCase(resource.title)}
      active={active}
      onSelect={setActive}
      onClose={onClose}
      sections={parts.map((part) => ({
        ...part,
        content: (
          <form key={part.id} id="record-form" noValidate onSubmit={submit} className="grid grid-cols-1 content-start gap-5 sm:grid-cols-2">
            {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-ink sm:col-span-2">{error}</p>}
            {part.fields.map((field) => (
              <div key={field.key} className={field.wide || ['rich', 'image', 'media', 'gallery'].includes(field.type) ? 'sm:col-span-2' : ''}>
                <Field field={field} value={form[field.key]} onChange={(v) => setForm((f) => ({ ...f, [field.key]: v }))} pillars={unwrap(pillars.data) ?? []} />
              </div>
            ))}
          </form>
        ),
      }))}
      footer={(
        <>
          {next && <Button onClick={() => setActive(next.id)}>{`Next: ${labelCase(next.label)}`}</Button>}
          <SaveButton type="submit" form="record-form" pending={save.pending}>{isNew ? 'Add' : 'Save'}</SaveButton>
        </>
      )}
    />
  );
}

/** How a stored value reads in a row's details. */
function shown(field, value) {
  if (isEmpty(value) || ['password', 'image', 'media', 'gallery', 'switch', 'pillar'].includes(field.type)) return null;
  if (Array.isArray(value)) return value.join(', ');
  if (field.type === 'select') return field.options.find((o) => o.value === value)?.label ?? value;
  if (field.type === 'rich') return clip(strip(value), 400);
  if (field.type === 'textarea') return <span className="whitespace-pre-line">{value}</span>;
  return String(value);
}

/**
 * One list the dashboard manages (see resources.js): its figures, then a
 * table in one card, a section for each status or group. Pick a row and the
 * bar shows what you can do with it; the icon at its end shows all of it.
 * A resource's `rowAction` ({ label, icon, Panel }) adds an action opening Panel.
 */
export default function ResourcePage({ resource }) {
  const { searchQuery } = useSearch();
  const [params, setParams] = useSearchParams();
  const [editing, setEditing] = useState(null);
  const [acting, setActing] = useState(null); // the record a rowAction's panel is open for
  const [group, setGroup] = useState('all');
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['admin', resource.endpoint], queryFn: () => api.get(resource.endpoint).then((res) => unwrap(res.data)) });
  const all = useMemo(() => (Array.isArray(query.data) ? query.data : []), [query.data]);
  const { status, groups } = resource;
  const title = labelCase(resource.title);
  // In a sentence: "projects", but "RSVPs" stays as it is.
  const plural = /^[A-Z]{2}/.test(resource.title) ? resource.title : resource.title.toLowerCase();

  // "?new" opens the form (the overview's shortcuts).
  const asked = params.has('new');
  useEffect(() => {
    if (!asked) return;
    if (!resource.readOnlyCreate) setEditing({});
    setParams((p) => { p.delete('new'); return p; }, { replace: true });
  }, [asked, resource, setParams]);

  const remove = useAdminAction((id) => api.delete(`${resource.endpoint}/${id}`), {
    confirm: { title: `Delete this ${resource.noun}?`, message: 'It disappears from the website straight away. This can’t be undone.', confirmLabel: 'Delete' },
    success: `The ${resource.noun} was deleted`,
    invalidate: [[resource.endpoint], ['admin', resource.endpoint]],
  });

  const found = useFilteredItems(all, searchQuery);
  const pick = useRowSelection(found, (item) => {
    const row = resource.row(item);
    return {
      label: row.title,
      actions: [
        { id: 'edit', label: 'Edit', icon: Pencil, onClick: () => setEditing(item), variant: 'secondary' },
        row.link && { id: 'open', label: 'Open on the Website', icon: ExternalLink, onClick: () => window.open(row.link, '_blank', 'noopener') },
        resource.rowAction && { id: 'row-action', label: resource.rowAction.label, icon: resource.rowAction.icon, onClick: () => setActing(item) },
        { id: 'delete', label: 'Delete', icon: Trash2, variant: 'danger', onClick: () => remove.run(item.id) },
      ].filter(Boolean),
    };
  });

  const add = { id: 'add', label: `Add ${labelCase(resource.noun)}`, icon: Plus, onClick: () => setEditing({}), variant: 'secondary' };
  const isOn = (item) => Boolean(item[status.field]);
  const groupName = (item) => groups.options.find((o) => o.id === item[groups.field])?.label ?? item[groups.field];
  const has = (key) => all.some((item) => !isEmpty(resource.row(item)[key]));
  const columns = [
    {
      id: 'title', label: 'Name', primary: true,
      render: (item) => {
        const row = resource.row(item);
        return (
          <span className="flex min-w-0 items-center gap-3">
            {'image' in row && <span className="hidden h-9 w-12 shrink-0 overflow-hidden @xl:block rounded-lg border border-line bg-tone-50">{row.image && <img src={mediaUrl(row.image)} alt="" loading="lazy" className="h-full w-full object-cover" />}</span>}
            <span className="min-w-0 truncate">{row.title}</span>
          </span>
        );
      },
      detail: () => null,
    },
    has('subtitle') && { id: 'about', label: 'About', render: (item) => resource.row(item).subtitle, detail: () => null },
    has('date') && { id: 'date', label: 'Added', width: '11rem', render: (item) => day(resource.row(item).date) },
    (status || groups) && {
      id: 'status', label: status ? 'Status' : groups.label, width: '8.75rem', phone: true,
      render: (item) => (status ? <Badge tone={isOn(item) ? 'ok' : 'neutral'}>{isOn(item) ? status.on : status.off}</Badge> : <Badge tone={groups.tone?.[item[groups.field]] ?? 'neutral'}>{groupName(item)}</Badge>),
    },
    has('badge') && !(groups && !status && groups.field === 'status') && { id: 'badge', label: 'Note', width: '9.5rem', render: (item) => { const { badge } = resource.row(item); return badge && <Badge mark={false}>{String(badge).replace('_', ' ')}</Badge>; } },
    // The name is the dialog's title already.
    ...resource.fields.filter((f) => !['title', 'name'].includes(f.key)).map((field) => ({ id: `field-${field.key}`, label: field.label, detailOnly: true, render: (item) => shown(field, item[field.key]) })),
  ].filter(Boolean);

  // A section for each status, or each group where there is no status.
  const kinds = [
    { id: 'all', label: `All ${title}`, icon: status ? Layers : undefined, test: () => true },
    ...(status ? [{ id: 'on', label: status.on, icon: CheckCircle2, test: isOn }, { id: 'off', label: status.off, icon: CircleSlash, test: (i) => !isOn(i) }]
      : (groups?.options ?? []).map((o) => ({ id: o.id, label: o.label, test: (i) => i[groups.field] === o.id }))),
  ];
  const inGroup = (item) => !status || group === 'all' || item[groups.field] === group;
  const sections = kinds.map((kind) => {
    const rows = found.filter((item) => kind.test(item) && inGroup(item));
    const last = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const at = Math.min(page, last);
    return {
      id: kind.id, label: kind.label, icon: kind.icon, flush: true,
      count: query.data ? all.filter(kind.test).length : undefined,
      footer: rows.length > PAGE_SIZE ? <div className="w-full"><AdminPagination currentPage={at} pageSize={PAGE_SIZE} totalItems={rows.length} onPageChange={setPage} /></div> : undefined,
      render: () => (query.isError ? <QueryError what={plural} onRetry={query.refetch} error={query.error} /> : (
        <AdminRecordTable
          {...pick.table}
          label={title}
          rows={rows.slice((at - 1) * PAGE_SIZE, at * PAGE_SIZE)}
          columns={columns}
          detailTitle={(item) => resource.row(item).title}
          empty={(
            <EmptyState
              loading={query.isLoading}
              icon={Layers}
              searchQuery={searchQuery}
              message={kind.id === 'all' ? `No ${plural} yet.` : 'Nothing here yet.'}
              action={resource.readOnlyCreate || kind.id !== 'all' ? undefined : { label: add.label, onClick: add.onClick, icon: Plus }}
            />
          )}
        />
      )),
    };
  });

  const count = (test) => (query.data ? all.filter(test).length : '—');
  return (
    <Page
      title={title}
      description={resource.description}
      stats={kinds.slice(0, 3).map((k, i) => ({ label: i ? k.label : 'All', value: count(k.test) }))}
      sections={sections}
      onSectionChange={() => { setPage(1); pick.clear(); }}
      selection={pick.selection}
      search={`Search ${plural}`}
      filters={status && groups ? {
        groups: [{
          id: groups.field, label: groups.label, value: group, defaultValue: 'all',
          onChange: (v) => { setGroup(v); setPage(1); },
          options: [{ id: 'all', label: 'All' }, ...groups.options.map((o) => ({ ...o, count: all.filter((i) => i[groups.field] === o.id).length }))],
        }],
      } : undefined}
      actions={resource.readOnlyCreate ? [] : [add]}
    >
      {acting && resource.rowAction && <resource.rowAction.Panel record={acting} onClose={() => setActing(null)} />}
      {editing && <Editor key={editing.id ?? 'new'} resource={resource} record={editing} onClose={() => setEditing(null)} />}
    </Page>
  );
}
