/**
 * A phone with anything inside: a picture (MediaFrame uses it), or real page
 * pieces, so a visitor can try a screen without an account. Live content is as
 * wide as the phone and scrolls inside it.
 *
 * @param {boolean} [scroll] - Let the screen scroll (live content)
 * @param {string}  [label]  - Names the screen for screen readers (live content)
 */
export default function PhoneFrame({ children, scroll = false, label, className = '' }) {
  return (
    <div
      role={label ? 'group' : undefined}
      aria-label={label}
      className={`okjt-page-colors relative mx-auto aspect-[9/19] w-full max-w-[17rem] overflow-hidden rounded-[2.4rem] border-[7px] border-fill bg-fill shadow-[0_40px_80px_-30px_color-mix(in_srgb,var(--okjt-shadow,var(--color-ink))_70%,transparent)] ${className}`}
    >
      <div className="absolute left-1/2 top-2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-fill" aria-hidden="true" />
      <div tabIndex={scroll ? 0 : undefined} className={`h-full rounded-[1.9rem] bg-surface ${scroll ? 'overflow-y-auto overscroll-contain pt-8 [scrollbar-width:none]' : 'overflow-hidden'}`}>{children}</div>
    </div>
  );
}
