import { useParams } from 'react-router-dom';
import { Eyebrow } from '@okjt/site';
import JourneyPage from '../components/Journey';
import usePageMeta from '../components/usePageMeta';
import Stack from '../components/Stack';
import { live, useProjects, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { finished, imageFor, integrationBySlug, STATUS } from '../lib/integrations';
import { address } from '../lib/text';
import NotFound from './NotFound';

/** One integration, in the case study's format: overview, opportunity, what was built, where it runs. */
export default function IntegrationDetail() {
  const { slug } = useParams();
  const { setting } = useSettings();
  const { data: projectData } = useProjects();
  const integration = integrationBySlug(slug);
  usePageMeta(integration?.title, integration?.tagline);
  if (!integration) return <NotFound />;

  const projects = live(projectData);
  const fallback = setting('hero_integrations_media') || setting('hero_services_media') || DEFAULT_HERO;
  const usedIn = integration.projects.map((s) => projects.find((p) => p.slug === s)).filter(Boolean);
  // Products it runs in, as pictures beside the story; sections past them get a card instead.
  const pictures = [...new Set(usedIn.map((p) => p.bg_image || p.image).filter(Boolean))];
  const picture = (n) => (pictures[n] ? { src: pictures[n], url: address(`/projects/${usedIn[n]?.slug}`) } : undefined);

  const card = (children) => <div className="glass rounded-[2rem] p-6 sm:p-8">{children}</div>;
  const facts = card(
    <>
      <Eyebrow>At a glance</Eyebrow>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        {[
          ['Status', STATUS[integration.status]],
          ['Kind', integration.category],
          ['Built and run by', 'OKJTechnologies'],
          ['Runs in', `${integration.runsIn.length} ${integration.runsIn.length === 1 ? 'place' : 'places'}`],
        ].map(([label, value]) => (
          <div key={label}><dt className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted">{label}</dt><dd className="mt-1 font-display text-xl font-light text-ink">{value}</dd></div>
        ))}
      </dl>
    </>,
  );
  const impact = integration.figure && card(
    <>
      <Eyebrow>In one line</Eyebrow>
      <div className="mt-4 font-display text-5xl font-extralight leading-tight tracking-tight text-ink sm:text-6xl">{integration.figure}</div>
      <p className="mt-4 text-soft">{integration.figureLabel}</p>
    </>,
  );
  const stackCard = integration.technologies.length > 0 && <Stack names={integration.technologies} />;

  const story = [
    { id: 'overview', when: integration.category, title: 'The integration', intro: integration.overview, aside: facts },
    { id: 'opportunity', when: 'Why', title: 'The opportunity', intro: integration.opportunity, aside: impact || facts },
    { id: 'built', when: 'How', title: 'What was built', steps: integration.steps, aside: stackCard || facts, stackInline: true },
    { id: 'runs-in', when: 'In use', title: 'Where it runs', details: integration.runsIn, detailsLabel: 'Runs in', aside: facts },
  ].filter((s) => s.intro || s.steps?.length || s.details?.length);

  const chapters = story.map(({ aside, stackInline, ...s }, n) => ({
    ...s,
    media: picture(n),
    aside: picture(n) ? undefined : aside,
    // The stack sits beside the words when the left column holds a picture.
    stack: stackInline && picture(n) ? integration.technologies : undefined,
    steps: s.id === 'runs-in' ? usedIn.map((p) => ({ title: `See ${p.title}`, text: p.tagline, to: `/projects/${p.slug}` })) : s.steps,
  }));

  const others = finished.filter((i) => i.slug !== slug);
  const sameKind = others.filter((i) => i.category === integration.category);

  return (
    <JourneyPage
      hero={{
        media: imageFor(integration, projects) || fallback,
        eyebrow: integration.category,
        title: integration.title,
        text: integration.tagline,
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/integrations', label: 'Integrations' }, { label: integration.title }],
        cta: { to: '/contact', label: 'Integrate With Us' },
        secondary: { to: '/tools/estimate', label: 'Estimate the Cost' },
      }}
      glance={[
        [integration.figure, integration.figureLabel],
        [STATUS[integration.status], 'status'],
        [integration.category, 'kind'],
        [String(integration.technologies.length), 'technologies'],
      ]}
      label="The integration"
      chapters={chapters}
      toolkit={{
        eyebrow: 'More integrations',
        title: sameKind.length ? `More in ${integration.category.toLowerCase()}` : 'Other integrations',
        cards: [...sameKind, ...others.filter((i) => !sameKind.includes(i))].slice(0, 4).map((i) => ({
          to: `/integrations/${i.slug}`, image: imageFor(i, projects) || fallback, tags: [i.category, STATUS[i.status]], title: i.title, text: i.tagline,
        })),
      }}
      onward={{ to: '/contact', tags: ['Next step'], title: 'Need this in your platform?', text: 'Share a short brief. Every brief receives a reply with next steps within two business days.' }}
      faqs={false}
    />
  );
}
