import { MessageSquareQuote, MonitorCheck } from 'lucide-react';
import JourneyPage from '../components/Journey';
import ClientLogos from '../components/ClientLogos';
import useQuickLook from '../components/Details';
import { live, useClients, useProjects, useSettings, useStats, useTestimonials } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { bySector, sectorOf } from '../lib/sectors';
import { picturesOf, statsOf } from '../lib/studio';
import { clip } from '../lib/text';

/** Platforms in daily use, what clients say, and who they are. */
export default function ClientImpact() {
  const { setting } = useSettings();
  const { look, dialog } = useQuickLook();
  const { data: projects, isLoading } = useProjects();
  const { data: testimonials } = useTestimonials();
  const { data: clients } = useClients();
  const { data: stats } = useStats();
  const clientWork = live(projects).filter((p) => p.type !== 'flagship');
  const featured = clientWork.filter((p) => p.is_featured);
  const shown = (featured.length ? featured : clientWork).slice(0, 6);
  const quotes = live(testimonials);
  const orgs = live(clients);

  const chapters = [
    shown.length > 0 && {
      id: 'in-use',
      icon: MonitorCheck,
      when: 'Every day',
      title: 'Platforms in daily use',
      intro: 'Clinics, law firms, workshops, event companies and nonprofits run on these.',
      steps: shown.map((p) => ({ title: p.client_name && !p.title.includes(p.client_name) ? `${p.title} · ${p.client_name}` : p.title, text: clip(p.tagline || p.description, 140), to: `/projects/${p.slug}`, onOpen: () => look('project', shown, p, { eyebrow: 'Client work', title: 'Platforms in Daily Use' }) })),
      details: [...new Set(shown.map((p) => sectorOf(p).label))],
      detailsLabel: 'Sectors',
    },
    quotes.length > 0 && {
      id: 'in-their-words',
      icon: MessageSquareQuote,
      when: `${quotes.length} ${quotes.length === 1 ? 'client' : 'clients'}`,
      title: 'In their words',
      intro: 'What clients say about working together, in their own words.',
      steps: quotes.map((t) => ({ title: `“${t.quote}”`, text: [t.name, t.role, t.company].filter(Boolean).join(', ') })),
    },
  ].filter(Boolean);

  return (
    <JourneyPage
      loading={isLoading}
      hero={{
        media: setting('hero_client_impact_media') || DEFAULT_HERO,
        eyebrow: 'Client Impact',
        title: 'Work that clients\nrely on.',
        text: 'Platforms in daily use by clinics, law firms, workshops, event companies and nonprofits, with clients’ own words where they have shared them.',
        breadcrumbs: [{ to: '/', label: 'Home' }, { label: 'Client Impact' }],
        cta: { to: '/contact', label: 'Start a Project' },
        secondary: { to: '/projects', label: 'Every Project' },
      }}
      glance={live(stats).length ? statsOf(live(stats)).map((s) => [s.value, s.label]) : [
        [String(clientWork.length), 'client platforms'],
        [String(orgs.length), 'organisations'],
        [String(quotes.length), 'testimonials'],
      ]}
      label="The impact"
      tabs={{ title: 'Used every day, and what clients say.' }}
      chapters={chapters}
      toolkit={{
        eyebrow: 'By sector',
        title: 'The work, sector<br />by sector.',
        more: 'See the work',
        cards: bySector(clientWork).slice(0, 4).map((g) => ({ to: `/projects#sector-${g.id}`, image: picturesOf(g.projects.find((p) => picturesOf(p).length))[0], tag: `${g.projects.length} ${g.projects.length === 1 ? 'project' : 'projects'}`, title: g.label, text: g.line })),
      }}
      closing={{ title: 'Your platform next?' }}
    >
      <ClientLogos clients={orgs} text="Some of the organisations whose platforms OKJTechnologies has designed, built and looked after." />
      {dialog}
    </JourneyPage>
  );
}
