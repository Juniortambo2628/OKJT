import { useParams } from 'react-router-dom';
import { ExternalLink, Hammer, Layers, Lightbulb, TrendingUp } from 'lucide-react';
import { Container, Eyebrow } from '@okjt/site';
import { CARD_TITLE_SMALL, LEAD, Reveal, TITLE_APP, TallPairs } from '@okjt/site/studio';
import { Lines, TabSection } from '../components/Panels';
import StudioPage, { StudioLoading, WideScreen } from '../components/Studio';
import Gallery from '../components/Gallery';
import Html from '../components/Html';
import SimilarWorkPrompt from '../components/SimilarWorkPrompt';
import Stack from '../components/Stack';
import usePageMeta from '../components/usePageMeta';
import { live, useItem, useProjects } from '../lib/content';
import { mediaUrl } from '../lib/media';
import { sectorOf } from '../lib/sectors';
import { figuresOf, inStudioOrder, picturesOf } from '../lib/studio';
import { clip, listItems, strip } from '../lib/text';
import NotFound from './NotFound';

/** "Public website. Loads quickly…": the first words as the row's title. */
const rowOf = (item) => {
  const [, head, rest] = item.match(/^(.{3,60}?[.:])\s+(.+)$/) || [];
  return head ? { title: head.replace(/[.:]$/, ''), text: rest } : { title: item };
};
/** The words before the first list, and those after it, so neither is lost or out of order. */
const aroundList = (html) => {
  const text = String(html ?? '');
  const at = text.search(/<ul/i);
  if (at < 0) return [text, ''];
  return [text.slice(0, at), text.slice(at).replace(/<ul[\s\S]*?<\/ul>/gi, '')];
};

/** A case study: the work in its own colours, a screen of it, then the story and the pictures. */
export default function ProjectDetail() {
  const { slug } = useParams();
  const { data: project, isLoading, error } = useItem(`/projects/${slug}`);
  const { data: all } = useProjects();
  usePageMeta(project?.title, project?.tagline || project?.description);
  if (error?.response?.status === 404) return <NotFound />;
  if (isLoading || !project) return <StudioLoading />;

  const flagship = project.type === 'flagship';
  const sector = sectorOf(project);
  const pictures = picturesOf(project);
  const others = inStudioOrder(live(all)).filter((p) => p.id !== project.id && p.gallery?.some(Boolean));
  const related = others.filter((p) => (flagship ? p.type === 'flagship' : sectorOf(p).id === sector.id));
  const more = [...related, ...others.filter((p) => !related.includes(p) && p.type === project.type)].slice(0, 2);
  const figures = figuresOf(project.significant_figure);

  const story = [
    { key: 'problem', eyebrow: 'Why', title: 'The opportunity', icon: Lightbulb },
    { key: 'methodology', eyebrow: 'How', title: 'What was built', icon: Hammer },
    { key: 'outcome', eyebrow: 'What changed', title: 'The outcome', icon: TrendingUp },
  ].filter((s) => strip(project[s.key]));

  return (
    <StudioPage
      hero={{
        tint: pictures[0] || project.bg_image || project.image,
        eyebrow: flagship ? 'Flagship Product' : [project.client_name, sector.label].filter((v) => v && v !== project.title).join(' · '),
        title: project.title,
        text: project.tagline,
        breadcrumbs: [{ to: '/', label: 'Home' }, { to: '/projects', label: 'Work' }, { label: project.title }],
        cta: { to: `/contact?project=${encodeURIComponent(project.title)}`, label: 'Start a Similar Project' },
        actions: project.url && (
          <a href={project.url} target="_blank" rel="noopener noreferrer" className="okjt-pill okjt-pill-glass inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 sm:text-base">
            Visit the Platform <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        ),
        stats: figures.length ? figures : undefined,
      }}
      faqs={false}
      closing={{ eyebrow: 'Next step', title: 'Something like this, for you?', text: 'Share a short brief. Every brief receives a reply with next steps within two business days.', to: `/contact?project=${encodeURIComponent(project.title)}` }}
    >
      {pictures[0] && <WideScreen src={pictures[0]} alt={`${project.title} on screen`} />}

      {strip(project.description) && (
        <Container className="py-20 sm:py-28">
          <Reveal className="mx-auto max-w-5xl">
            <Eyebrow>The project</Eyebrow>
            <p id="overview" className={`mt-4 ${LEAD} text-ink`}>{strip(project.description)}</p>
          </Reveal>
        </Container>
      )}

      <TabSection
        eyebrow="The story"
        title="Why, how, and what changed."
        items={[
          ...story.map((s, i) => {
            const [before, after] = aroundList(project[s.key]);
            const rows = listItems(project[s.key]).map(rowOf);
            return {
              id: s.key,
              name: s.title,
              note: s.eyebrow,
              icon: s.icon,
              image: pictures[i + 1] || pictures[0],
              meta: s.eyebrow,
              body: (
                <>
                  {strip(before) && <Html html={before} />}
                  {rows.length > 0 && <Lines items={rows} />}
                  {strip(after) && <Html html={after} />}
                </>
              ),
            };
          }),
          project.technologies?.length > 0 && { id: 'built-with', name: 'Built with', note: 'The tools underneath', icon: Layers, body: <Stack names={project.technologies} /> },
        ].filter(Boolean)}
      />

      {project.testimonial_quote && (
        <Container className="py-24">
          <Reveal as="figure" className="mx-auto max-w-5xl text-center">
            <blockquote className={`${LEAD} text-ink`}>“{strip(project.testimonial_quote)}”</blockquote>
            {project.testimonial_author && <figcaption className="mt-6 text-sm text-soft">{project.testimonial_author}</figcaption>}
          </Reveal>
        </Container>
      )}

      <Gallery title={`${project.title.split(':')[0]}, in pictures`} images={pictures} />

      {more.length > 0 && (
        <TallPairs
          id="more-work"
          intro={<><Eyebrow>More work</Eyebrow><h2 className={`mt-4 ${TITLE_APP} text-ink`}>{flagship ? 'Other products of ours' : 'Also built here'}</h2></>}
          titleClass={CARD_TITLE_SMALL}
          cards={more.map((p) => ({
            title: p.title,
            tag: p.type === 'flagship' ? 'Flagship' : p.client_name,
            text: p.tagline || clip(p.description, 140),
            frame: { src: mediaUrl(picturesOf(p)[0]), alt: `${p.title} on screen` },
            more: { label: 'Read the case study', about: p.title, to: `/projects/${p.slug}` },
          }))}
        />
      )}
      <SimilarWorkPrompt project={project} />
    </StudioPage>
  );
}
