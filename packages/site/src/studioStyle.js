/**
 * The one style per shared role on a studio page: titles, huge cards, card
 * words, stat numbers, radius, gutter. A page uses these, never its own
 * one-off sizes. Colours come from the theme, which must be a dark one: the
 * words sit on photos in `ink`.
 */
export const TITLE_XL = 'font-display text-[clamp(2.75rem,8vw,8rem)] font-light leading-[0.9] tracking-[-0.05em]';
export const TITLE_APP = 'font-display text-[clamp(2.5rem,5vw,4.5rem)] font-light leading-[0.95] tracking-[-0.05em]';
export const LEAD = 'font-display text-[clamp(2rem,4vw,3.8rem)] font-light leading-[1.05] tracking-[-0.04em]';

/* The hero's words, buttons and numbers fit the first screen on a phone. */
export const HERO_BOX = 'flex min-h-[100svh] flex-col justify-end pb-6 pt-24 sm:pb-16 sm:pt-36';
export const HERO_LEAD = 'max-w-xl text-base leading-relaxed text-body sm:text-lg';

export const CARD = 'group relative h-[78vh] overflow-hidden rounded-[1.75rem] shadow-[0_-30px_80px_-30px_rgba(0,0,0,.9)]';
/* On a phone a card that slides or turns is as wide as one the page stacks (12px each side). */
export const CARD_W = 'w-[calc(100vw-1.5rem)] sm:w-[46vw]';
/* A pinned scene on a phone: the card stands clear of the top bar and of what's at the foot, on a screen the browser's own bars have shortened, and no taller than a screenshot and its words fill. */
export const SCENE_CARD = 'max-sm:h-[min(78vh,calc(100svh-8.25rem),calc(62.5vw+18rem))]';
/* On a phone a screenshot keeps its own shape, whole from side to side; only its foot is cut when the words need the room.
   It reaches wider than the words, 8px from the card's edge, with corners that follow the card's. */
export const CARD_SCREEN = 'max-sm:-mx-4 max-sm:h-auto max-sm:w-[calc(100%+2rem)] max-sm:max-w-none max-sm:flex-initial max-sm:rounded-[1.25rem]';
export const CARD_PHOTO = 'absolute bg-cover bg-center transition-transform duration-[1400ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105';
export const CARD_SHADE = 'absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-black/40';
export const CARD_META = 'flex gap-6 text-[12px] text-ink/80';
export const CARD_TITLE = 'font-display text-[clamp(2.8rem,5.6vw,6.4rem)] font-light leading-[0.9] tracking-[-0.05em] text-ink';
export const CARD_TITLE_SMALL = 'font-display text-[clamp(2.25rem,3.4vw,4rem)] font-light leading-[0.95] tracking-[-0.045em] text-ink';
/* On a phone a stacked card is short, so its title is the size of the other cards' and leaves the room to the screenshot. */
export const CARD_TITLE_STACK = `${CARD_TITLE} max-sm:text-[2.25rem]`;
export const CARD_TEXT = 'mt-3 max-w-md text-sm leading-relaxed text-ink/75';
export const CARD_PAD = 'absolute inset-x-6 bottom-6 sm:inset-x-8 sm:bottom-8';
export const CARD_TOP = 'absolute inset-x-6 top-5 sm:inset-x-8';

export const RADIUS = 'rounded-[1.75rem]';
export const GUTTER = 'px-6 sm:px-10';
export const STAT_NUM = 'font-display text-3xl font-extralight text-ink sm:text-5xl';
export const STAT_LABEL = 'mt-1 text-xs text-soft';

/** The card on the right of a two-sided row (ShowcaseTabs `panelClassName`): frosted glass, one height, so a choice doesn't move the page. */
export const SHOWCASE = 'okjt-frost justify-between !rounded-[1.75rem] border border-line lg:min-h-[min(36rem,calc(100svh-8rem))]';
export const SHOWCASE_TITLE = 'font-display text-3xl font-light leading-[1.02] tracking-[-0.04em] text-ink sm:text-4xl';
