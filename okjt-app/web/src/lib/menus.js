import { useMemo } from 'react';
import { Gauge } from 'lucide-react';
import { live, usePillars, useProjects, useServices, useSettings } from './content';
import { PROOF, TOOLS, serviceColumns, studioColumns, workColumns } from './menuColumns';
import { bySector } from './sectors';
import { inStudioOrder } from './studio';

export function useServicesMenu() {
  const { data } = useServices();
  return useMemo(() => ({ columns: serviceColumns(live(data)), extras: { icon: Gauge, label: 'Free tools', links: TOOLS }, all: { to: '/services', label: 'All services' } }), [data]);
}

export function useWorkMenu() {
  const { data } = useProjects();
  return useMemo(() => {
    const projects = live(data);
    return {
      columns: workColumns(bySector(projects.filter((p) => p.type !== 'flagship')), inStudioOrder(projects.filter((p) => p.type === 'flagship'))),
      extras: { label: 'See also', links: PROOF },
      all: { to: '/projects', label: 'All projects' },
    };
  }, [data]);
}

export function useStudioMenu() {
  const { data } = usePillars();
  const { setting } = useSettings();
  const booking = Boolean(setting('booking_url'));
  return useMemo(() => ({ columns: studioColumns(live(data), booking) }), [data, booking]);
}
