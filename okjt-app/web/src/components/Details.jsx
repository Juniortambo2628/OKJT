import { useCallback, useState } from 'react';
import { DetailDialog, PillLink } from '@okjt/site';
import { StatRow } from '@okjt/site/studio';
import { Lines, Ticks } from './Panels';
import { iconOf } from '../lib/icons';
import { mediaUrl } from '../lib/media';
import { principleFor } from '../lib/principles';
import { figuresOf, picturesOf } from '../lib/studio';
import { clip, listItems, strip } from '../lib/text';

/** A project card's two buttons: the quick look, and the project's own page beside it. */
export const projectButtons = (project, onLook) => [
  { label: 'A quick look', about: project.title, onClick: onLook },
  { label: 'View project', about: project.title, to: `/projects/${project.slug}` },
];

/** The words of a rich text without its lists, short. */
const words = (html, length) => clip(String(html ?? '').replace(/<ul[\s\S]*?<\/ul>/gi, ' '), length);

function Picture({ src, alt }) {
  if (!src) return null;
  return <img src={mediaUrl(src)} alt={alt} loading="lazy" className="aspect-[16/9] w-full rounded-2xl sm:aspect-[21/9] border border-white/15 object-cover object-top" />;
}

/** One topic of a quick look: a picture and what it is (its button to the whole page is in the dialog's foot). */
function Topic({ image, alt, lead, children }) {
  return (
    <div className="space-y-6">
      <Picture src={image} alt={alt} />
      {lead && <p className="leading-relaxed text-body">{lead}</p>}
      {children}
    </div>
  );
}

const topicOf = {
  project: (p) => ({
    id: p.slug,
    label: p.title,
    hint: p.client_name && p.client_name !== p.title ? p.client_name : undefined,
    title: p.title,
    action: <PillLink to={`/projects/${p.slug}`} arrow>View Project</PillLink>,
    render: () => {
      const built = listItems(p.methodology).slice(0, 4);
      const figures = figuresOf(p.significant_figure);
      return (
        <Topic
          image={picturesOf(p)[0]}
          alt={`${p.title} on screen`}
          lead={clip(p.description || p.tagline, 320)}
        >
          {figures.length > 0 && <StatRow stats={figures} />}
          {built.length > 0 && <Ticks title="What was built" items={built.map((b) => clip(b, 110))} />}
        </Topic>
      );
    },
  }),
  service: (s) => ({
    id: s.slug,
    label: s.title,
    icon: iconOf(s.icon),
    title: s.title,
    action: <PillLink to={`/services/${s.slug}`} arrow>The Full Page</PillLink>,
    render: () => {
      const included = listItems(s.content);
      return (
        <Topic
          image={s.image}
          alt=""
          lead={words(s.content, 420) || strip(s.description)}
        >
          {included.length > 0 && <Ticks title="What it covers" items={included} />}
        </Topic>
      );
    },
  }),
  principle: (p) => ({
    id: p.slug,
    label: p.title,
    icon: iconOf(p.icon),
    title: p.title,
    action: <PillLink to={`/our-approach/${p.slug}`} arrow>Read It in Full</PillLink>,
    render: () => {
      const principle = principleFor(p);
      const own = listItems(p.content);
      return (
        <Topic image={p.image} alt="" lead={words(p.content || p.overview, 420)}>
          {(own.length > 0 || principle) && <Lines items={own.length ? own.map((title) => ({ title })) : principle.points} />}
          {principle?.receive && <Ticks title="What you receive" items={principle.receive} />}
        </Topic>
      );
    },
  }),
};

/**
 * The quick look: a dialog on a few projects, services or principles, so
 * someone can glance through them without leaving the page (Kevin, 23
 * December 2026). Their own pages stay, for reading in full and for links.
 *   const { look, dialog } = useQuickLook();
 *   look('project', projects, project, { eyebrow, title })
 */
export default function useQuickLook() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const look = useCallback((kind, list, item, { eyebrow, title }) => setOpen({ items: list.map(topicOf[kind]), initial: item?.slug, eyebrow, title }), []);
  return { look, dialog: open && <DetailDialog open onClose={close} {...open} /> };
}
