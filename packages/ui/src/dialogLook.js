/**
 * How every dialog looks (Kevin, 29 December 2026): Mkreativity's search
 * window. A white card with dark words on every page, dark ones included
 * (okjt-theme writes `.okjt-dialog` its light colours), icons on small tiles,
 * the chosen part on a pale fill, and no lines between the header, the body,
 * the footer and the columns: space keeps them apart. A long one has two
 * sides: its parts down the left on a laptop, in a row on a phone. One source
 * for the kit's dialogs, exported as DIALOG for a project that draws its own.
 *
 * A project may set `--okjt-dialog-backdrop`.
 */
export const DIALOG = {
  backdrop: 'bg-[var(--okjt-dialog-backdrop,rgb(0_0_0/0.6))] backdrop-blur-sm',
  /* The same, for a native <dialog>. */
  nativeBackdrop: 'backdrop:bg-[var(--okjt-dialog-backdrop,rgb(0_0_0/0.6))] backdrop:backdrop-blur-sm',
  card: 'okjt-dialog flex flex-col overflow-hidden border border-line bg-surface font-sans text-body',
  corners: 'rounded-3xl sm:rounded-[2rem]',
  /* The long one: the whole screen on a phone, one size on a laptop. */
  screen: 'okjt-dialog flex h-dvh w-screen flex-col overflow-hidden bg-surface font-sans text-body sm:h-[min(44rem,calc(100dvh-3rem))] sm:w-[min(68rem,calc(100vw-3rem))] sm:rounded-[2rem] sm:border sm:border-line',
  header: 'flex shrink-0 items-center justify-between gap-4 px-5 pb-3 pt-5 sm:px-8 sm:pb-4 sm:pt-7',
  title: '!font-sans !text-xl !font-medium !leading-snug !text-ink [overflow-wrap:anywhere] sm:!text-2xl',
  description: 'mt-1 text-sm text-soft',
  round: 'grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-tint text-ink transition-colors hover:border-line-strong disabled:opacity-35',
  body: 'min-h-0 flex-1 overflow-y-auto px-5 pb-6 pt-2 sm:px-8',
  footer: 'flex shrink-0 flex-wrap items-center justify-end gap-2 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-8 sm:pb-6',
  sides: 'flex min-h-0 flex-1 flex-col lg:flex-row',
  parts: 'flex shrink-0 gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] sm:px-6 lg:w-72 lg:flex-col lg:overflow-y-auto lg:pb-6 lg:pl-5 lg:pr-0 lg:pt-2',
  part: (on) => `flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 lg:w-full ${on ? 'bg-tint font-semibold text-ink' : 'font-medium text-body hover:bg-tint/60 hover:text-ink'}`,
  partName: 'block whitespace-nowrap lg:whitespace-normal',
  partHint: 'hidden text-xs font-normal text-soft lg:block',
  /* The tile an icon sits on: a part's, a search result's. */
  icon: 'grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-tint text-ink ring-1 ring-inset ring-line',
};
