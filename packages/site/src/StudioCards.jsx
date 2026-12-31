import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Chip, Eyebrow } from './ui.js';
import { labelCase } from './labelCase.js';
import ScrollBody from './ScrollBody.js';
import { Reveal, useStill } from './StudioMotion.js';
import { CARD, CARD_META, CARD_PAD, CARD_PHOTO, CARD_SCREEN, CARD_SHADE, CARD_TEXT, CARD_TITLE, CARD_TITLE_STACK, CARD_TOP, CARD_W, GUTTER, RADIUS, SCENE_CARD, SHOWCASE_TITLE, TITLE_XL } from './studioStyle.js';

const url = (src) => (src ? `url("${src}")` : undefined);

function useProgress(ref, offset = ['start start', 'end end']) {
  return useScroll({ target: ref, offset }).scrollYProgress;
}

const MORE = 'okjt-pill okjt-pill-glass inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20';

/** The card's button: a link (`to`), or a dialog (`onClick`). `about` names what it is about, for screen readers. */
function MoreButton({ label, about, to, onClick, className = '' }) {
  const name = about ? `${labelCase(label)}: ${about}` : undefined;
  const look = `${MORE}${className}`;
  if (to) return <Link to={to} aria-label={name} className={look}>{labelCase(label)}</Link>;
  return <button type="button" aria-haspopup="dialog" aria-label={name} onClick={onClick} className={look}>{labelCase(label)}</button>;
}

/** One button, or a list of them side by side (a quick look, and the page itself). */
function More({ more }) {
  if (!Array.isArray(more)) return <MoreButton {...more} className=" mt-5" />;
  const buttons = more.filter(Boolean);
  if (!buttons.length) return null;
  return <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">{buttons.map((button) => <MoreButton key={button.label} {...button} />)}</div>;
}

/**
 * The one huge card; every section below is built from it. A photo fills it,
 * under a large light title.
 *
 * @param {string} image   - The photo
 * @param {object} [frame] - { src, alt }: a screenshot instead. It keeps its own words readable: whole,
 *   in a frame, over a soft blur of itself (beside the words on a wide card, above them on a narrow one)
 * @param {number} [n]     - The card's number, "01"
 * @param {string[]} [meta] - Small words at the top
 * @param {object|object[]} [more] - { label, about, to | onClick }, or several, side by side
 */
export function HugeCard({ image, frame, n, meta = [], title, titleClass = CARD_TITLE, text, children, photoStyle, className = '', as: Title = 'p', top, style, more }) {
  const words = (
    <>
      <Title className={titleClass}>{title}</Title>
      {text && <p className={CARD_TEXT}>{text}</p>}
      {children}
      {more && <More more={more} />}
    </>
  );
  return (
    <div className={`${CARD} ${frame ? '@container bg-black' : ''} ${className}`} style={style}>
      <motion.div aria-hidden="true" className={`${CARD_PHOTO} ${frame ? 'inset-[-12%] opacity-55 blur-2xl' : 'inset-[-6%]'}`} style={{ backgroundImage: url(frame?.src ?? image), ...photoStyle }} />
      <div className={CARD_SHADE} />
      <div className={`${CARD_TOP} ${CARD_META} items-center`}>
        {n !== undefined && <span>{String(n).padStart(2, '0')}</span>}
        {meta.filter(Boolean).map((m) => <span key={m}>{m}</span>)}
        {top && <span className="ml-auto">{top}</span>}
      </div>
      {frame ? (
        <div className="absolute inset-x-6 bottom-6 top-14 flex flex-col gap-6 max-sm:top-12 max-sm:justify-between max-sm:gap-5 sm:inset-x-8 sm:bottom-8 @4xl:flex-row-reverse @4xl:items-end @4xl:gap-10">
          <img src={frame.src} alt={frame.alt ?? ''} loading="lazy" className={`min-h-0 w-full flex-1 rounded-2xl border border-white/20 object-cover object-top ${CARD_SCREEN} @4xl:h-full @4xl:w-auto @4xl:min-w-0 @4xl:flex-[3]`} />
          <div className="max-sm:shrink-0 @4xl:flex-[2]">{words}</div>
        </div>
      ) : <div className={CARD_PAD}>{words}</div>}
    </div>
  );
}

/** Section heading: the eyebrow over a title in the one big style (or `titleClass`). */
export function SectionTitle({ eyebrow, children, className = '', titleClass = TITLE_XL, center = false }) {
  return (
    <div className={`${center ? 'text-center' : ''} ${className}`}>
      {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
      <h2 className={`mt-4 ${titleClass} text-ink`}>{children}</h2>
    </div>
  );
}

/**
 * What the card on the right of a two-sided row holds (ShowcaseTabs, with
 * SHOWCASE as its `panelClassName`): a picture with the name on it, what's
 * inside, then the actions. From Mkreativity's "Your work".
 *
 * @param {string} [image]    - A photo, behind the name; without one the name stands on its own
 * @param {object} [frame]    - { src, alt }: a screenshot instead, in a frame beside the name, over a soft blur of itself
 * @param {string} [meta]     - Small words over the picture
 * @param {ReactNode} [tag]   - A badge in the picture's corner
 * @param {ReactNode} [actions] - Buttons, under everything
 * @param {boolean} [fit]     - In a `ShowcaseTabs fit`: the picture and the buttons stay, what's between them scrolls
 */
export function ShowcaseCard({ image, frame, meta, title, tag, children, actions, fit = false, as: Title = 'h3' }) {
  const top = (meta || tag) && <div className="flex items-center justify-between gap-3"><p className={CARD_META}>{meta}</p>{tag}</div>;
  return (
    <div className={`flex flex-col gap-5 ${fit ? 'min-h-0 flex-1' : 'h-full'}`}>
      {image || frame ? (
        <div className={`relative shrink-0 overflow-hidden ${frame || fit ? 'h-32' : 'h-48'} ${fit ? 'sm:h-[clamp(8rem,21svh,14rem)]' : 'sm:h-56'} ${RADIUS}`}>
          <div className={`absolute bg-cover ${frame ? 'inset-[-12%] bg-top opacity-70 blur-2xl' : 'inset-0 bg-center'}`} style={{ backgroundImage: url(frame?.src ?? image) }} aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/50" aria-hidden="true" />
          {frame && <img src={frame.src} alt={frame.alt ?? ''} loading="lazy" className="absolute -bottom-px left-[46%] top-8 hidden w-[62%] rounded-tl-2xl border border-white/20 object-cover object-left-top sm:block" />}
          {top && <div className="absolute inset-x-5 top-5">{top}</div>}
          <Title className={`absolute bottom-5 left-5 ${frame ? 'right-5 sm:right-auto sm:max-w-[42%]' : 'right-5'} ${SHOWCASE_TITLE}`}>{title}</Title>
        </div>
      ) : <div className={fit ? 'shrink-0' : undefined}>{top}<Title className={`${top ? 'mt-3' : ''} ${SHOWCASE_TITLE}`}>{title}</Title></div>}
      {fit ? <ScrollBody label={typeof title === 'string' ? title : undefined}>{children}</ScrollBody> : <div className="flex-1 space-y-5">{children}</div>}
      {actions && <div className={`flex flex-wrap gap-3${fit ? ' shrink-0' : ''}`}>{actions}</div>}
    </div>
  );
}

/* px of each waiting card left showing, as a tab */
const STRIP = 56;

/**
 * Huge cards that pin and stack on top of each other as you scroll.
 *
 * @param {Array} cards  [{ title, who?, text, image | frame, kinds?: string[], more? }]
 */
export function StackCards({ id, eyebrow, title, cards }) {
  const ref = useRef(null);
  const anchors = useRef([]);
  const still = useStill();
  const progress = useProgress(ref);
  const count = cards.length;
  const jump = (i) => {
    const anchor = anchors.current[i];
    if (!anchor) return;
    const top = anchor.getBoundingClientRect().top + window.scrollY - (window.innerHeight * 0.09 + i * STRIP);
    window.scrollTo({ top, behavior: still ? 'auto' : 'smooth' });
  };
  return (
    <section id={id} ref={ref} className="relative px-3 pb-[10vh] pt-24 sm:px-4">
      <SectionTitle eyebrow={eyebrow} className="mb-10 px-3 sm:px-6">{title}</SectionTitle>
      {cards.map((card, i) => (
        <Fragment key={card.title}>
          <div ref={(el) => { anchors.current[i] = el; }} aria-hidden="true" />
          <StackCard card={card} i={i} count={count} progress={progress} onJump={() => jump(i)} />
        </Fragment>
      ))}
    </section>
  );
}

function StackCard({ card, i, count, progress, onJump }) {
  const still = useStill();
  const scale = useTransform(progress, [Math.min(1, (i + 1) / count), 1], [1, 1 - (count - 1 - i) * 0.03]);
  const height = `calc(91vh - ${count * STRIP + 24}px)`;
  return (
    <div className="sticky" style={{ top: `calc(9vh + ${i * STRIP}px)`, bottom: `calc(${(count - i) * STRIP + 8}px - (${height}))`, marginBottom: i === count - 1 ? 0 : '14vh' }}>
      <motion.div style={still ? {} : { scale }} className="relative origin-top">
        <HugeCard image={card.image} frame={card.frame} n={i + 1} meta={[card.title, card.who]} title={card.title} titleClass={card.frame ? CARD_TITLE_STACK : undefined} text={card.text} more={card.more} className="!h-[var(--stack-h)]" style={{ '--stack-h': height }}>
          {card.kinds?.length > 0 && <div className={`mt-5 max-w-xl flex-wrap gap-2 ${card.frame ? 'hidden sm:flex' : 'flex'}`}>{card.kinds.map((kind) => <Chip key={kind}>{kind}</Chip>)}</div>}
        </HugeCard>
        <button type="button" onClick={onJump} aria-label={`Go to ${card.title}`} className="absolute inset-x-0 top-0 z-10 cursor-pointer rounded-t-[1.75rem] hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent" style={{ height: STRIP }} />
      </motion.div>
    </div>
  );
}

/**
 * A deck of huge cards turning in 3D in front of one giant line of words.
 *
 * @param {Array} cards   [{ title, tag?, text, image | frame, more? }]
 * @param {number} [pace] - How much scrolling each card takes, in vh
 */
export function CardDeck({ id, line, cards, eyebrow, pace = 85, titleClass }) {
  const still = useStill();
  const ref = useRef(null);
  const progress = useProgress(ref);
  const count = cards.length;
  const turn = useTransform(progress, [0.08, 0.92], [0, count - 1]);
  const x = useTransform(progress, [0, 1], ['8%', '-62%']);
  const [active, setActive] = useState(0);
  useEffect(() => turn.on('change', (v) => setActive(Math.round(v))), [turn]);
  const big = 'whitespace-nowrap font-display text-[17vw] font-light leading-none tracking-[-0.05em] text-ink';
  const card = (c, i) => <HugeCard image={c.image} frame={c.frame} n={i + 1} meta={[c.tag]} title={c.title} titleClass={titleClass} text={c.text} more={c.more} className={still ? '' : SCENE_CARD} />;
  if (still) {
    return (
      <section id={id} className="py-24">
        <div className={`${GUTTER} text-center`}><Eyebrow>{eyebrow}</Eyebrow></div>
        <p aria-hidden="true" className={`mt-6 overflow-hidden text-center ${big}`}>{line}</p>
        <div className="mt-10 grid grid-cols-1 gap-4 px-3 sm:grid-cols-2 sm:px-4">{cards.map((c, i) => <div key={c.title}>{card(c, i)}</div>)}</div>
      </section>
    );
  }
  return (
    <section id={id} ref={ref} className="relative" style={{ height: `${count * pace + 60}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden">
        <motion.p aria-hidden="true" style={{ x }} className={`absolute left-0 top-1/2 z-0 -translate-y-1/2 ${big}`}>{line}</motion.p>
        <div className="absolute inset-0 z-10 flex items-center justify-center max-sm:bottom-[3.25rem] max-sm:top-20" style={{ perspective: '1800px' }}>
          {cards.map((c, i) => <DeckLayer key={c.title} i={i} turn={turn}>{card(c, i)}</DeckLayer>)}
        </div>
        <div className="absolute bottom-[3vh] left-1/2 z-20 flex -translate-x-1/2 items-center gap-4 whitespace-nowrap">
          <Eyebrow>{eyebrow}</Eyebrow>
          <span className="flex gap-2" aria-hidden="true">{cards.map((c, i) => <span key={c.title} className={`h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-accent' : 'w-1.5 bg-white/30'}`} />)}</span>
        </div>
      </div>
    </section>
  );
}

function DeckLayer({ i, turn, children }) {
  const angle = useTransform(turn, (v) => (i - v) * 42);
  const transform = useTransform(angle, (a) => `translateX(${Math.sin((a * Math.PI) / 180) * 42}vw) translateZ(${(Math.cos((a * Math.PI) / 180) - 1) * 30}vw) rotateY(${a}deg)`);
  const opacity = useTransform(angle, (a) => (Math.abs(a) > 100 ? 0 : 1 - Math.max(0, Math.abs(a) - 50) / 50));
  const zIndex = useTransform(angle, (a) => 100 - Math.round(Math.abs(a)));
  // A card turned away can't be tabbed to.
  const visibility = useTransform(angle, (a) => (Math.abs(a) > 100 ? 'hidden' : 'visible'));
  return <motion.div style={{ transform, opacity, zIndex, visibility }} className={`absolute ${CARD_W} [backface-visibility:hidden]`}>{children}</motion.div>;
}

/**
 * Huge cards that slide sideways as you scroll down.
 *
 * @param {Array} items  [{ title, who?, when?, text, image | frame, more? }]
 * @param {string} [length]  How much scrolling it takes, e.g. '300vh' (60vh a card, and 100vh)
 */
export function CardRail({ id, eyebrow, title, titleClass, cardTitleClass, items, length }) {
  const still = useStill();
  const ref = useRef(null);
  const track = useRef(null);
  const [distance, setDistance] = useState(0);
  useEffect(() => {
    const measure = () => track.current && setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [items.length]);
  const progress = useProgress(ref);
  const x = useTransform(progress, [0, 1], [0, -distance]);
  const backgroundPositionX = useTransform(progress, [0, 1], ['30%', '70%']);
  const inner = (
    <div ref={track} className="flex w-max items-stretch gap-4 px-3 sm:px-4">
      <div className={`flex w-[min(80vw,34rem)] shrink-0 flex-col justify-end pb-6 ${GUTTER} !pl-3 sm:!pl-6`}>
        <SectionTitle eyebrow={eyebrow} titleClass={titleClass}>{title}</SectionTitle>
      </div>
      {items.map((item, i) => (
        <div key={item.title} className={`${CARD_W} shrink-0`}>
          <HugeCard image={item.image} frame={item.frame} n={i + 1} meta={[item.who, item.when]} title={item.title} titleClass={cardTitleClass} text={item.text} more={item.more} photoStyle={still ? {} : { backgroundPositionX }} className={still ? '' : SCENE_CARD} />
        </div>
      ))}
      <div className="w-[6vw] shrink-0" />
    </div>
  );
  // Without the motion the row scrolls sideways by hand, so every card can still be reached.
  if (still) return <section id={id} tabIndex={0} aria-label={typeof title === 'string' ? title : eyebrow} className="overflow-x-auto py-20">{inner}</section>;
  return (
    <section id={id} ref={ref} className="relative" style={{ height: length ?? `${items.length * 60 + 100}vh` }}>
      <div className="sticky top-0 flex h-[100svh] items-center overflow-hidden pt-16 max-sm:pb-[3.25rem] max-sm:pt-20">
        <motion.div style={{ x }}>{inner}</motion.div>
      </div>
    </section>
  );
}

const SPOTS = [[-30, -22], [28, -26], [-36, 18], [34, 20], [-8, -34], [10, 30], [-22, 2], [24, -4], [0, 26]];

/** Pictures flying out of the dark toward you while the words hold still. `length`: how much scrolling it takes ('320vh'). */
export function FlyThrough({ id, images, length, children }) {
  const still = useStill();
  const ref = useRef(null);
  const progress = useProgress(ref);
  const opacity = useTransform(progress, [0.05, 0.25, 0.85, 1], [0, 1, 1, 0.6]);
  if (still) {
    return (
      <section id={id} className="relative flex min-h-[80vh] items-center justify-center overflow-hidden py-24">
        {images.slice(0, 6).map((image, i) => (
          <div key={i} aria-hidden="true" className="absolute aspect-[4/5] w-[14vw] rounded-[1.75rem] bg-cover bg-center opacity-60" style={{ backgroundImage: url(image), left: `${50 + SPOTS[i][0]}%`, top: `${50 + SPOTS[i][1]}%`, transform: 'translate(-50%,-50%)' }} />
        ))}
        <div className="relative z-10 px-6 text-center">{children}</div>
      </section>
    );
  }
  return (
    <section id={id} ref={ref} className="relative h-[320vh]" style={length ? { height: length } : undefined}>
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0" style={{ perspective: '900px' }} aria-hidden="true">
          {images.map((image, i) => <FlyImage key={i} image={image} i={i} count={images.length} progress={progress} spot={SPOTS[i % SPOTS.length]} />)}
        </div>
        <motion.div style={{ opacity }} className="relative z-20 px-6 text-center [text-shadow:0_6px_40px_color-mix(in_srgb,var(--color-paper)_90%,transparent)]">{children}</motion.div>
      </div>
    </section>
  );
}

function FlyImage({ image, i, count, progress, spot }) {
  const start = (i / count) * 0.6;
  const z = useTransform(progress, [start, start + 0.38], [-1400, 700]);
  const opacity = useTransform(progress, [start, start + 0.08, start + 0.3, start + 0.38], [0, 1, 1, 0]);
  return (
    <motion.div
      style={{ z, opacity, left: `${50 + spot[0]}%`, top: `${50 + spot[1]}%`, backgroundImage: url(image) }}
      className="absolute aspect-[4/5] w-[16vw] min-w-[140px] -translate-x-1/2 -translate-y-1/2 rounded-[1.75rem] bg-cover bg-center shadow-[0_40px_80px_-30px_#000]"
    />
  );
}

/** A card that starts tilted in 3D and straightens until it fills the screen. `image`, or `media` that fills its parent. `length`: how much scrolling it takes ('200vh'). */
export function ExpandCard({ id, image, media, length, children }) {
  const still = useStill();
  const ref = useRef(null);
  const progress = useProgress(ref, ['start end', 'end end']);
  const rotateX = useTransform(progress, [0, 0.7], [28, 0]);
  const rotateZ = useTransform(progress, [0, 0.7], [-10, 0]);
  const width = useTransform(progress, [0.1, 0.8], ['62vw', '100vw']);
  const height = useTransform(progress, [0.1, 0.8], ['62vh', '100vh']);
  const borderRadius = useTransform(progress, [0.5, 0.85], [28, 0]);
  const inner = (
    <>
      <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: url(image) }}>{media}</div>
      <div className="absolute inset-0 bg-[radial-gradient(80%_70%_at_30%_60%,color-mix(in_srgb,var(--color-paper)_25%,transparent),color-mix(in_srgb,var(--color-paper)_85%,transparent))]" />
      <div className={`relative flex h-full flex-col justify-center ${GUTTER}`}>{children}</div>
    </>
  );
  if (still) return <section id={id} className="relative h-[100vh] overflow-hidden">{inner}</section>;
  return (
    <section id={id} ref={ref} className="relative h-[200vh]" style={length ? { height: length } : undefined}>
      <div className="sticky top-0 flex h-[100svh] items-center justify-center overflow-hidden" style={{ perspective: '1400px' }}>
        <motion.div style={{ width, height, rotateX, rotateZ, borderRadius }} className="relative overflow-hidden shadow-[0_80px_160px_-60px_#000]">{inner}</motion.div>
      </div>
    </section>
  );
}

/**
 * Huge cards in two offset columns, with a slow drift inside each photo.
 *
 * @param {Array} cards  [{ title, accent?, tag?, text?, image | frame, note?, noteLabel?, more? }]
 * @param {string} [titleClass] - The cards' title style, e.g. CARD_TITLE_SMALL for long names
 */
export function TallPairs({ id, intro, cards, titleClass }) {
  return (
    <section id={id} className="relative px-3 pb-24 sm:px-4">
      <div className={`mx-auto max-w-5xl py-20 text-center ${GUTTER}`}>{intro}</div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {cards.map((card, i) => <Reveal key={card.title} y={80} className={i % 2 ? 'lg:mt-[30vh]' : ''}><PairCard card={card} i={i} titleClass={titleClass} /></Reveal>)}
      </div>
    </section>
  );
}

function PairCard({ card, i, titleClass }) {
  const still = useStill();
  const ref = useRef(null);
  const progress = useProgress(ref, ['start end', 'end start']);
  const y = useTransform(progress, [0, 1], ['-6%', '6%']);
  return (
    <div ref={ref}>
      <HugeCard image={card.image} frame={card.frame} n={i + 1} meta={[card.tag]} title={<>{card.title}{card.accent && <><br /><span className="text-accent">{card.accent}</span></>}</>} titleClass={titleClass} text={card.text} more={card.more} photoStyle={still ? {} : { y }}>
        {card.note && (
          <div className="okjt-frost mt-6 max-w-md rounded-2xl p-4 text-sm leading-relaxed text-ink/90">
            {card.noteLabel && <span className="mr-2"><Chip>{card.noteLabel}</Chip></span>}{card.note}
          </div>
        )}
      </HugeCard>
    </div>
  );
}
