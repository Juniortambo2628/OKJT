/**
 * How every dialog in the kit looks, from Mkreativity's DetailDialog: a solid
 * card with a hairline and wide corners, the title over a line with a round
 * close button beside it, the parts down the left, and the buttons under a
 * line at the bottom. Modal, AdminModal, the confirm box, TwoPaneDialog and
 * DetailDialog all draw themselves from this, so they can't drift apart; a
 * dialog a project draws itself takes the same classes.
 *
 * What dims the page is written as a colour, not `black`: a dark theme that
 * swaps black and white (TenaFi) would get a pale haze instead.
 * `--okjt-dialog-backdrop` changes it. `okjt-dialog` keeps the card solid
 * where glass.css makes cards see-through.
 */
export const DIALOG = {
  backdrop: 'bg-[var(--okjt-dialog-backdrop,rgb(0_0_0/0.6))] backdrop-blur-sm',
  // The same, for the browser's own <dialog>.
  nativeBackdrop: 'backdrop:bg-[var(--okjt-dialog-backdrop,rgb(0_0_0/0.6))] backdrop:backdrop-blur-sm',
  card: 'okjt-dialog flex flex-col overflow-hidden border border-line bg-surface text-body',
  corners: 'rounded-3xl sm:rounded-[2rem]',
  // Fills a phone's screen; a wide card of one height on anything larger.
  screen: 'okjt-dialog flex h-dvh w-screen flex-col overflow-hidden bg-surface text-body sm:h-[min(44rem,calc(100dvh-3rem))] sm:w-[min(68rem,calc(100vw-3rem))] sm:rounded-[2rem] sm:border sm:border-line',
  header: 'flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4 sm:px-8 sm:py-5',
  title: '!font-sans !text-xl !font-medium !leading-snug !text-ink [overflow-wrap:anywhere] sm:!text-2xl',
  description: 'mt-1 text-sm text-soft',
  round: 'grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:bg-tint disabled:opacity-35',
  body: 'min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-8',
  footer: 'flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8',
  // The parts: a row along the top on small screens, down the left on large ones.
  sides: 'flex min-h-0 flex-1 flex-col lg:flex-row',
  parts: 'flex shrink-0 gap-1 overflow-x-auto border-b border-line p-3 [scrollbar-width:none] lg:w-64 lg:flex-col lg:gap-0 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-5 lg:py-6',
  part: (on) => `flex shrink-0 items-center gap-3 rounded-full px-4 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 lg:w-full lg:rounded-none lg:border-l-2 lg:py-3 ${on
    ? 'bg-fill font-semibold text-on-ink lg:border-accent lg:bg-transparent lg:text-ink'
    : 'text-soft hover:text-ink lg:border-line'}`,
  partName: 'block whitespace-nowrap lg:whitespace-normal',
  partHint: 'hidden text-xs font-normal text-soft lg:block',
};
