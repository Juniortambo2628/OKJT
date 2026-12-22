/**
 * The app's only two button styles, taken from the shared admin toolbar:
 *  - primary:   white, bordered (the toolbar's "Refresh" / "Select All")
 *  - secondary: filled brown (the toolbar's "Add User")
 *  - danger:    the primary style with red text, for destructive actions
 *
 * A project sets their shape for the whole dashboard with `theme.controls: 'pill'`
 * (okjt.config.js): one height, fully round, filled or outlined. The okjt-btn-*
 * classes are what that styles; on their own they draw nothing.
 *
 * Use <Button> wherever you can; call buttonClass() only for elements that
 * can't be a Button (e.g. a <label> wrapping a file input).
 */
export const BUTTON_BASE =
  'okjt-btn inline-flex items-center justify-center gap-2 rounded-xl font-medium whitespace-nowrap transition-all ' +
  'disabled:opacity-50 disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:cursor-not-allowed ' +
  '[&_svg]:w-4 [&_svg]:h-4 [&_svg]:shrink-0';

export const BUTTON_VARIANTS = {
  primary: 'okjt-btn-outline bg-surface/80 text-body hover:bg-surface border border-tone-200/60',
  secondary: 'okjt-btn-fill bg-accent text-[color:var(--color-on-accent,#ffffff)] hover:bg-accent-dark shadow-md border border-transparent',
  danger: 'okjt-btn-outline okjt-btn-danger bg-surface/80 text-red-600 hover:bg-red-50 border border-tone-200/60',
};

export const BUTTON_SIZES = {
  sm: 'okjt-btn-sm px-3 py-1.5 text-xs',
  md: 'okjt-btn-md px-4 py-2.5 text-sm',
  lg: 'okjt-btn-lg px-6 py-3 text-base',
  // Square, icon-only buttons; give them an aria-label.
  icon: 'okjt-btn-icon p-2.5 text-sm',
  'icon-sm': 'okjt-btn-icon-sm p-1.5 text-xs',
};

// Typeface only — colours and shape stay the same (e.g. a serif to match a
// project's lettering).
export const BUTTON_FONTS = {
  sans: '',
  serif: 'font-serif !font-semibold tracking-wide text-[1.1em]',
};

export function buttonClass({ variant = 'primary', size = 'md', font = 'sans', fullWidth = false, className = '' } = {}) {
  return [
    BUTTON_BASE,
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary,
    BUTTON_SIZES[size] || BUTTON_SIZES.md,
    BUTTON_FONTS[font] || '',
    fullWidth ? 'w-full' : '',
    className,
  ].filter(Boolean).join(' ');
}
