/**
 * AdminToolbarStatus: what is happening now, at the front of the floating toolbar (a phase and
 * its countdown, "Paused", "Saving…"). Asked for by GenAlpha ("move the info blocks, the paused
 * message, the phase and the timer onto the floating toolbar") so the workspace card keeps the room.
 *
 * It is never tucked away: on phones it takes the bar's first row, centred, above the actions,
 * where a thumb and an eye already are; from small screens up it sits first in the one row.
 * The page owns its announcements: give the status an aria-live region for changes that matter
 * (a phase starts, the clock pauses), not for every tick.
 */
export default function AdminToolbarStatus({ children }) {
  return (
    <div data-toolbar-status className="flex basis-full sm:basis-auto min-w-0 items-center justify-center">
      {children}
    </div>
  );
}
