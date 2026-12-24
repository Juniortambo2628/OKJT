import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calculator, FolderKanban, Gauge, Layers, MessageCircle } from 'lucide-react';
import { useInsights, usePillars, useProjects, useServices } from './content';
import { itemsOf } from './searchItems';

/** Runs only while the search is open, so nobody else downloads the lists for it. */
export function useSearchItems() {
  const services = useServices();
  const projects = useProjects();
  const insights = useInsights();
  const pillars = usePillars();
  const integrations = useQuery({ queryKey: ['search', 'integrations'], queryFn: () => import('../pages/Integrations').then((m) => m.INTEGRATIONS), staleTime: Infinity });
  const lists = [services, projects, insights, pillars, integrations];
  // A list that can't load is left out rather than holding up the rest.
  const loading = lists.some((list) => list.isLoading);
  return useMemo(() => (loading ? undefined : itemsOf({ services: services.data, projects: projects.data, insights: insights.data, pillars: pillars.data, integrations: integrations.data })),
    [loading, services.data, projects.data, insights.data, pillars.data, integrations.data]);
}

export const SUGGESTIONS = [
  { to: '/services', title: 'What we build', text: 'Every service, by area', icon: Layers },
  { to: '/projects', title: 'Our work', text: 'Projects by sector, and our own products', icon: FolderKanban },
  { to: '/tools/estimate', title: 'What it would cost', text: 'A price range and a timeline in two minutes', icon: Calculator },
  { to: '/tools/site-check', title: 'Check your website', text: 'Free: search, link previews and speed', icon: Gauge },
  { to: '/contact', title: 'Start a project', text: 'Send a short brief', icon: MessageCircle },
];
