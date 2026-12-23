import { useParams } from 'react-router-dom';
import { Briefcase, Layers, ListChecks, Quote } from 'lucide-react';
import JourneyPage from '../components/Journey';
import usePageMeta from '../components/usePageMeta';
import { live, useItem, usePillars, useProjects } from '../lib/content';
import { principleFor, standoutProjects } from '../lib/principles';
import { clip, listItems, sectionsOf, slugify } from '../lib/text';
import NotFound from './NotFound';

/** One principle: its text in chapters, then the services built on it. */
export default function PillarDetail() {
  const { slug } = useParams();
  const { data: pillar, isLoading, error } = useItem(`/pillars/${slug}`);
  const { data: all } = usePillars();
  const { data: projects } = useProjects();
  usePageMeta(pillar?.title, pillar?.overview);
  if (error?.response?.status === 404) return <NotFound />;
  const others = live(all).filter((p) => p.id !== pillar?.id);
  const services = live(pillar?.services);
  const parts = sectionsOf(pillar?.content || '');

  const chapters = [
    ...parts.map((part, i) => ({
      id: part.title ? slugify(part.title) : 'principle',
      icon: Quote,
      when: i === 0 ? 'The principle' : undefined,
      title: part.title || pillar?.title || '',
      intro: i === 0 && !part.title ? clip(pillar?.overview, 240) : undefined,
      body: part.body,
    })),
    pillar && principleFor(pillar) && !listItems(pillar.content).length && {
      id: 'what-goes-in',
      icon: ListChecks,
      when: 'In practice',
      title: principleFor(pillar).lead,
      steps: principleFor(pillar).points,
      details: principleFor(pillar).receive,
      detailsLabel: 'What you receive',
    },
    pillar && principleFor(pillar) && {
      id: 'standout',
      icon: Briefcase,
      when: 'The work',
      title: 'Standout projects',
      intro: `Projects where ${pillar.title.toLowerCase()} made the difference.`,
      steps: standoutProjects(principleFor(pillar), live(projects), 5).map((x) => ({ title: x.title, text: clip(x.tagline || x.description, 140), to: `/projects/${x.slug}` })),
    },
    services.length > 0 && {
      id: 'in-practice',
      icon: Layers,
      when: 'In practice',
      title: `Services built on ${pillar?.title?.toLowerCase() || 'it'}`,
      intro: 'Where this principle shows up in the work.',
      steps: services.map((s) => ({ title: s.title, text: clip(s.description, 140), to: `/services/${s.slug}` })),
    },
  ].filter(Boolean);
  if (pillar && !chapters.length) chapters.push({ id: 'principle', when: 'The principle', title: pillar.title, intro: pillar.overview});

  return (
    <JourneyPage
      loading={isLoading}
      hero={{
        tint: pillar?.image,
        eyebrow: 'Approach',
        title: pillar?.title || '',
        text: clip(pillar?.overview, 220),
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/our-approach', label: 'Our Approach' }, { label: pillar?.title || '…' }],
        cta: { to: '/contact', label: 'Start a Project' },
        secondary: { to: '/our-approach', label: 'All Principles' },
      }}
      glance={pillar ? [
        [String(live(all).findIndex((p) => p.id === pillar.id) + 1).padStart(2, '0'), `of ${live(all).length} principles`],
        ...(services.length ? [[String(services.length), services.length === 1 ? 'service built on it' : 'services built on it']] : []),
        ['1', 'team from brief to launch'],
      ] : []}
      label="The principle"
      tabs={{ title: 'What it means for your project.' }}
      chapters={chapters}
      screen={pillar?.image}
      toolkit={{
        eyebrow: 'The other principles',
        title: 'How the rest gets done',
        cards: others.slice(0, 4).map((p) => ({ to: `/our-approach/${p.slug}`, title: p.title, text: clip(p.overview, 140) })),
      }}
    />
  );
}
