import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Briefcase, Globe, Inbox, ListOrdered, TrendingUp } from 'lucide-react';
import { AdminRecordTable, EmptyState, QueryError, useRowSelection } from '@okjt/dashboard';
import { Badge, formatDay } from '@okjt/ui';
import api, { unwrap } from '../lib/api';
import { useAdminUser } from './auth';
import { Page, Rows } from './parts';

const list = (path) => () => api.get(path).then((res) => unwrap(res.data));

/** Views per day for the last two weeks, as bars. */
function Bars({ points = [] }) {
  const max = Math.max(1, ...points.map((p) => p.views));
  if (!points.length) return <p className="py-10 text-center text-sm text-tone-500">No visits recorded yet. Visits are counted for visitors who allow it.</p>;
  return (
    <div className="flex h-64 items-end gap-1.5 sm:gap-2.5" role="img" aria-label={`Page views per day: ${points.map((p) => `${p.date} ${p.views}`).join(', ')}`}>
      {points.map((p) => (
        <div key={p.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-xs tabular-nums text-soft">{p.views}</span>
          {/* Pixels, not %: a percentage of an auto-height column is nothing. */}
          <div className="w-full rounded-t-md bg-accent/70" style={{ height: `${Math.max(4, Math.round((p.views / max) * 190))}px` }} />
          <span className="text-xs tabular-nums text-tone-500">{new Date(p.date).getDate()}</span>
        </div>
      ))}
    </div>
  );
}

export default function Overview() {
  const navigate = useNavigate();
  const { data: user } = useAdminUser();
  const analytics = useQuery({ queryKey: ['/analytics/summary'], queryFn: () => api.get('/analytics/summary').then((res) => res.data) });
  const requests = useQuery({ queryKey: ['admin', '/consultation-requests'], queryFn: list('/consultation-requests') });
  const projects = useQuery({ queryKey: ['admin', '/projects'], queryFn: list('/projects') });
  const a = analytics.data;
  const views = a?.views_over_time ?? [];
  const latest = (requests.data ?? []).slice(0, 8);
  const fresh = (requests.data ?? []).filter((r) => r.status === 'pending');
  const pick = useRowSelection(latest, (r) => ({
    label: `${r.first_name} ${r.last_name}`,
    actions: [{ id: 'open', label: 'Open Enquiries', icon: Inbox, onClick: () => navigate('/admin/requests'), variant: 'secondary' }],
  }));
  const visits = (render) => () => (analytics.isError ? <QueryError what="visits" onRetry={analytics.refetch} error={analytics.error} /> : a ? render() : <EmptyState loading />);

  return (
    <Page
      title={`Welcome Back${user?.name ? `, ${user.name.split(' ')[0]}` : ''}`}
      sectionsTitle="Overview"
      breadcrumb="Overview"
      description="What visitors see and what they send, at a glance."
      figures={[
        { label: 'Views this week', value: a?.week_views ?? '—', chart: views.length > 1 ? { kind: 'bars', values: views.map((p) => p.views), labels: views.map((p) => formatDay(p.date, { year: false })) } : undefined, contrast: true },
        { label: 'New enquiries', value: requests.data ? fresh.length : '—', hint: requests.data ? `of ${requests.data.length} so far` : undefined },
        { label: 'Visitors, 30 days', value: a?.unique_visitors ?? '—', hint: a ? `${a.month_views} views` : undefined },
        { label: 'Live projects', value: projects.data ? projects.data.filter((p) => p.is_active).length : '—', hint: projects.data ? `of ${projects.data.length} in all` : undefined },
      ]}
      onSectionChange={pick.clear}
      selection={pick.selection}
      actions={[
        { id: 'insight', label: 'Write an Insight', icon: BookOpen, onClick: () => navigate('/admin/insights?new=1'), variant: 'secondary' },
        { id: 'project', label: 'Add a Project', icon: Briefcase, onClick: () => navigate('/admin/projects?new=1') },
      ]}
      sections={[
        { id: 'visits', label: 'Visits', title: 'Page Views, Last 14 Days', icon: TrendingUp, render: visits(() => <Bars points={a.views_over_time} />) },
        {
          id: 'enquiries', label: 'Latest Enquiries', icon: Inbox, dot: fresh.length > 0, flush: true,
          render: () => (requests.isError ? <QueryError what="the enquiries" onRetry={requests.refetch} error={requests.error} /> : (
            <AdminRecordTable {...pick.table} label="Latest enquiries" rows={latest} detailTitle={(r) => `${r.first_name} ${r.last_name}`}
              empty={<EmptyState loading={requests.isLoading} icon={Inbox} message="No enquiries yet." />}
              columns={[
                { id: 'name', label: 'From', primary: true, render: (r) => `${r.first_name} ${r.last_name}` },
                { id: 'subject', label: 'About', render: (r) => r.subject || r.message },
                { id: 'status', label: 'Status', width: '9rem', phone: true, render: (r) => <Badge tone={r.status === 'pending' ? 'wait' : 'neutral'}>{r.status === 'pending' ? 'New' : r.status}</Badge> },
                { id: 'email', label: 'Email', detailOnly: true },
                { id: 'message', label: 'Message', detailOnly: true, render: (r) => r.message && <span className="whitespace-pre-line">{r.message}</span> },
              ]} />
          )),
        },
        {
          id: 'pages', label: 'Most Viewed Pages', icon: ListOrdered,
          render: visits(() => <Rows empty="Nothing yet." items={(a.top_pages ?? []).map((p) => ({ key: p.path, value: p.views, name: <a href={p.path} target="_blank" rel="noopener noreferrer" className="hover:text-accent">{p.path}</a> }))} />),
        },
        {
          id: 'sources', label: 'Sources', title: 'Where Visitors Come From', icon: Globe,
          render: visits(() => <Rows empty="Mostly direct visits." items={(a.top_referrers ?? []).map((r) => ({ key: r.referrer, value: r.count, name: r.referrer.replace(/^https?:\/\//, '') }))} />),
        },
      ]}
    />
  );
}
