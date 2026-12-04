import { Moon, Sun } from 'lucide-react';
import useColorMode from './colorMode.js';

const LABELS = { light: 'Switch to light mode', dark: 'Switch to dark mode' };

/**
 * ThemeToggle — one button that switches the page between its light and dark
 * colours and remembers the choice. Needs `theme.dark` or `theme.light` in
 * okjt.config.js and the head lines from `okjt-theme --head`.
 *
 * It shows what a press does: a moon in light mode, a sun in dark mode.
 *
 * @param {string} [className]     - the button's classes (default: a round, quiet icon button)
 * @param {string} [iconClassName] - the icon's size (default h-5 w-5)
 * @param {{ light: string, dark: string }} [labels] - what the button says to screen readers, by the mode it switches to
 */
export default function ThemeToggle({
  className = 'inline-flex items-center justify-center rounded-full p-2 text-body transition-colors hover:text-ink',
  iconClassName = 'h-5 w-5',
  labels = LABELS,
  ...props
}) {
  const { mode, toggle } = useColorMode();
  const next = mode === 'dark' ? 'light' : 'dark';
  const Icon = next === 'dark' ? Moon : Sun;
  return (
    <button type="button" onClick={toggle} aria-label={labels[next]} title={labels[next]} className={className} {...props}>
      <Icon className={iconClassName} aria-hidden="true" />
    </button>
  );
}
