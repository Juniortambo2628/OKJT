import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowUpRight, Gauge } from 'lucide-react';
import { Container, Eyebrow, PillLink, RollingWord, SectionHeading, SiteLayout, useRolling } from '@okjt/site';
import {
  BlurWords, CARD_TITLE_SMALL, CardDeck, CardRail, CursorLight, ExpandCard, FlyThrough, LEAD, Reveal, StackCards, StudioHero, TITLE_XL,
} from '@okjt/site/studio';
import { lines } from '../components/PageHero';
import LogoCarousel from '../components/LogoCarousel';
import MediaFill from '../components/MediaFill';
import { CardGridSkeleton, Empty } from '../components/States';
import { bySector } from '../lib/sectors';
import { AUDIENCES, FLYING, PROOF, inStudioOrder } from '../lib/studio';
import NewsletterSignup from '../components/NewsletterSignup';
import { formatDate, live, screenOf, useInsights, usePillars, useProjects, useSettings } from '../lib/content';
import { DEFAULT_HERO } from '../lib/defaults';
import { mediaUrl } from '../lib/media';
import { labelCase } from '@okjt/ui';

/** The headline and the studio's story while the CMS has none. */
const HEADLINE = ['The systems', 'organisations run on.'];
/* Smaller than the kit's title on a phone only, so "organisations run on." keeps to one line. */
const HERO_TITLE = `${TITLE_XL} max-sm:text-[min(2.75rem,10.4vw)]`;
const STORY = 'OKJTechnologies is a product engineering studio in Nairobi. It takes platforms from the first idea to daily use: planning, interface design, engineering, launch and ongoing support.';

const strip = (html) => String(html ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const firstSentence = (text) => (strip(text).match(/^.*?[.!?](\s|$)/)?.[0] || strip(text)).trim();

function Rolling({ words }) {
  const phrases = useMemo(() => words.map((phrase) => ({ phrase })), [words]);
  const { item, hold } = useRolling(phrases);
  return (
    <>
      <span className="sr-only">{words.join(' ')}</span>
      <RollingWord item={item} className="text-accent" {...hold} />
    </>
  );
}

const field = 'w-full rounded-2xl border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-faint focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30';

/** The free site check, offered on the home page: the address goes to /tools/site-check, which runs it. */
function SiteCheckOffer() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const submit = handleSubmit(({ url }) => navigate(`/tools/site-check?url=${encodeURIComponent(url.trim())}`));
  return (
    <div className="glass-strong grid grid-cols-1 gap-8 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-2 lg:items-center">
      <div>
        <Eyebrow>Free Tool</Eyebrow>
        <h2 className="mt-3 !font-display text-3xl !font-light leading-tight tracking-tight !text-ink sm:text-4xl">Can Google read your site?</h2>
        <p className="mt-4 max-w-md text-soft">A free check of any web page: whether search engines can crawl and index it, how it looks when shared, and how fast it loads on a phone, with a plain fix for each problem.</p>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-soft">Web Address</span>
          <input type="text" inputMode="url" autoComplete="url" placeholder="example.com" className={field} {...register('url', { required: 'The address of the page to check.' })} />
          {errors.url && <span role="alert" className="mt-1 block text-xs text-red-400">{errors.url.message}</span>}
        </label>
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-fill px-7 py-3.5 text-sm font-semibold text-on-ink transition-colors hover:bg-fill-hover">
            <Gauge className="h-4 w-4" aria-hidden="true" /> Check the Site
          </button>
          <Link to="/tools/site-check" className="text-sm font-semibold text-accent hover:text-accent-strong">What it checks</Link>
        </div>
      </form>
    </div>
  );
}

/** Who the platforms are for: huge cards that stack, each with the work done for that sector. */
function Audiences() {
  const { data } = useProjects();
  const cards = useMemo(() => {
    const groups = Object.fromEntries(bySector(live(data)).map((g) => [g.id, g.projects]));
    return AUDIENCES.map(({ sector, ...card }) => {
      const projects = groups[sector] ?? [];
      return {
        ...card,
        who: projects.length > 1 ? `${projects.length} projects` : undefined,
        kinds: projects.slice(0, 3).map((p) => p.title),
        more: { label: 'See the work', about: card.title, to: projects.length ? `/projects?sector=${sector}#clients` : '/projects' },
      };
    });
  }, [data]);
  return <StackCards id="work" eyebrow="Who it’s built for" title={<>Where the day<br />can’t stop.</>} cards={cards} />;
}

/** The products OKJTechnologies builds and runs itself, turning in front of their names. */
function Flagships() {
  const { data, isLoading } = useProjects();
  const flagships = inStudioOrder(live(data).filter((p) => p.type === 'flagship' && p.gallery?.some(Boolean)));
  if (isLoading) return <Container className="py-24"><CardGridSkeleton count={2} className="lg:grid-cols-2" /></Container>;
  if (!flagships.length) return null;
  const shown = flagships.slice(0, 7);
  return (
    <>
      <CardDeck
        id="flagship"
        eyebrow="Our own products"
        line={`${shown.map((p) => p.title.split(' ').slice(0, 3).join(' ')).join(' · ')} ·`}
        pace={60}
        titleClass={CARD_TITLE_SMALL}
        cards={shown.map((p) => ({
          title: p.title,
          tag: p.category?.split(/[,/]/)[0]?.trim(),
          text: p.tagline,
          frame: { src: mediaUrl(screenOf(p)), alt: `${p.title} on screen` },
          more: { label: 'Read the case study', about: p.title, to: `/projects/${p.slug}` },
        }))}
      />
      <Container className="pt-6 text-center"><PillLink to="/projects/flagship" variant="outline" arrow>How Flagship Products Are Built</PillLink></Container>
    </>
  );
}

/** The principles, sliding sideways. */
function Principles() {
  const { setting } = useSettings();
  const { data } = usePillars();
  const pillars = live(data);
  if (!pillars.length) return null;
  return (
    <CardRail
      id="approach"
      eyebrow={setting('vp_section_tagline', 'The Approach')}
      title={setting('vp_section_title', 'One continuous build, from first idea to live platform')}
      titleClass={LEAD}
      cardTitleClass={CARD_TITLE_SMALL}
      items={pillars.map((p) => ({
        title: p.title,
        text: firstSentence(p.content || p.overview),
        frame: { src: mediaUrl(p.image), alt: '' },
        more: { label: 'Read the principle', about: p.title, to: `/our-approach/${p.slug}` },
      }))}
    />
  );
}

/**
 * The home page in the studio look (@okjt/site/studio, lifted from
 * Mkreativity; Kevin, 23 December 2026): the message for big jobs first, the
 * proof under it, then who it is for, the products, the approach, and the way in.
 */
export default function Home() {
  // Pending only on a first visit (later ones start from the browser's copy):
  // the headline waits for the CMS's words rather than flashing the fallbacks.
  const { setting, isPending } = useSettings();
  const insights = useInsights();
  const words = setting('hero_rotating_words').split(',').map((w) => w.trim()).filter(Boolean);
  const latest = live(insights.data).slice(0, 3);
  const clip = setting('hero_home_video_1') || setting('hero_home_video_2') || DEFAULT_HERO;

  return (
    <SiteLayout overlay cta={false}>
      <div className="okjt-studio" hidden />
      <CursorLight />
      <StudioHero
        media={!isPending && <MediaFill src={clip} eager />}
        flash={false}
        titleClass={HERO_TITLE}
        eyebrow={setting('hero_tagline', 'Product engineering for African markets')}
        lead={setting('hero_lead', 'We plan, build and run platforms for hospitals, law firms, builders and events across Africa. One team, from the first brief to daily support.')}
        stats={PROOF}
        actions={(
          <>
            <PillLink to="/contact" variant="dark" size="lg">Start a Project</PillLink>
            <PillLink to="/projects" variant="glass" size="lg" arrow>View the Work</PillLink>
          </>
        )}
      >
        {isPending ? <span className="invisible block">{HEADLINE.join(' ')}</span> : (
          <>
            <BlurWords text={setting('hero_title_line1', HEADLINE[0])} />
            {words.length > 0 && <Rolling words={words} />}
            <span className="block text-accent"><BlurWords text={setting('hero_title_line2', HEADLINE[1])} delay={0.2} /></span>
          </>
        )}
      </StudioHero>

      <section className="pb-10 pt-16">
        <Container>
          <Reveal className="mx-auto max-w-5xl text-center">
            <Eyebrow>About OKJTech</Eyebrow>
            <h2 className={`mt-4 ${TITLE_XL} text-ink`}>{lines(setting('about_title', 'Big platforms.\nOne accountable team.'))}</h2>
            <p className="mx-auto mt-8 max-w-2xl text-base leading-relaxed text-body sm:text-lg">{strip(setting('about_story', STORY))}</p>
            <PillLink to="/about" variant="outline" className="mt-8" arrow>About the Studio</PillLink>
          </Reveal>
          <LogoCarousel />
        </Container>
      </section>

      <Audiences />

      <FlyThrough images={FLYING}>
        <Eyebrow>How it’s run</Eyebrow>
        <h2 className={`mt-4 ${TITLE_XL} text-ink`}>Ready for<br />the day it<br />has to work.</h2>
      </FlyThrough>

      <Flagships />

      <Principles />

      <section id="insights" className="py-24">
        <Container>
          <SectionHeading eyebrow={setting('insights_tagline', 'Insights')} title={setting('insights_title', 'Notes from the work')} />
          <div className="mt-14">
            {insights.isLoading ? <CardGridSkeleton count={3} /> : latest.length ? (
              <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {latest.map((i, n) => (
                  <li key={i.id}>
                    <Link to={`/insights/${i.slug}`} className="glass group flex h-full flex-col rounded-3xl p-6 transition-colors hover:border-accent/40">
                      <div className="font-display text-4xl font-extralight text-accent-soft">{String(n + 1).padStart(2, '0')}</div>
                      <div className="mt-3 text-[11px] font-semibold text-accent">{labelCase(i.category || 'Insight')}</div>
                      <h3 className="mt-2 !font-sans text-base !font-semibold !text-ink">{i.title}</h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-soft">{strip(i.excerpt || i.content)}</p>
                      <div className="mt-4 flex items-center justify-between text-xs text-muted">
                        <span>{formatDate(i.published_at || i.created_at)}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-accent-strong">Read <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ol>
            ) : <Empty>New notes are on the way.</Empty>}
          </div>
          <div className="mt-10 text-center"><PillLink to="/insights" variant="outline" arrow>All Insights</PillLink></div>
          <div className="mt-16"><NewsletterSignup source="home" /></div>
          <div id="site-check" className="mt-5"><SiteCheckOffer /></div>
        </Container>
      </section>

      <ExpandCard media={<MediaFill src={setting('bg_home_cta') || clip} />}>
        <div>
          <Eyebrow>{setting('cta_badge', 'Get in touch')}</Eyebrow>
          <h2 className={`mt-4 max-w-5xl ${TITLE_XL} text-ink`}>{setting('cta_title', 'Have a platform in mind?')}</h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-body sm:text-lg">{setting('cta_subtitle', 'Share a short brief. It will be mapped against the people the platform needs to serve, scoped into clear stages and returned with a realistic path to launch.')}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PillLink to="/contact" variant="dark" size="lg">Start a Project</PillLink>
            <PillLink to="/book" variant="glass" size="lg" arrow>Book a Call</PillLink>
          </div>
        </div>
      </ExpandCard>
    </SiteLayout>
  );
}
