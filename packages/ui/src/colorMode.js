import { useEffect, useState } from 'react';
import { COLOR_MODE_ATTRIBUTE, COLOR_MODE_KEY } from './theme.js';

/**
 * The page's colour mode, for themes with `theme.dark` or `theme.light`
 * (see okjt.config.js). The theme's CSS decides what shows: the device's
 * setting, unless the visitor chose, which puts data-theme="light"|"dark" on
 * <html> and keeps it in localStorage (the head script from `okjt-theme
 * --head` puts it back before the first paint).
 */

const DARK = '(prefers-color-scheme: dark)';
const CHANGE = 'okjt-color-mode';
const isMode = (value) => value === 'light' || value === 'dark';

/** 'light' or 'dark' if the visitor chose one, otherwise null. */
function readChoice() {
  const value = document.documentElement.getAttribute(COLOR_MODE_ATTRIBUTE);
  return isMode(value) ? value : null;
}

/** The mode showing: what the theme's CSS says, else the choice, else the device. */
function readMode() {
  const css = getComputedStyle(document.documentElement).getPropertyValue('--okjt-color-mode').trim();
  if (isMode(css)) return css;
  return readChoice() ?? (window.matchMedia?.(DARK).matches ? 'dark' : 'light');
}

function apply(mode) {
  const root = document.documentElement;
  if (isMode(mode)) root.setAttribute(COLOR_MODE_ATTRIBUTE, mode);
  else root.removeAttribute(COLOR_MODE_ATTRIBUTE);
  // Tell every useColorMode now; the MutationObserver also catches changes
  // made some other way, but only after the current task.
  window.dispatchEvent(new Event(CHANGE));
}

/**
 * Shows `mode` ('light' or 'dark') and remembers it on this device; null
 * forgets the choice and follows the theme's default again.
 */
export function setColorMode(mode) {
  apply(mode);
  try {
    if (isMode(mode)) localStorage.setItem(COLOR_MODE_KEY, mode);
    else localStorage.removeItem(COLOR_MODE_KEY);
  } catch {
    // Storage switched off: the choice lasts until the page is left.
  }
}

/**
 * `{ mode, choice, setMode, toggle }`: the mode showing ('light' or 'dark'),
 * the visitor's choice (or null), and ways to change it. Every component
 * using it follows changes made anywhere, in this tab or another.
 */
export default function useColorMode() {
  const ssr = typeof document === 'undefined';
  const [mode, setMode] = useState(() => (ssr ? 'light' : readMode()));
  const [choice, setChoice] = useState(() => (ssr ? null : readChoice()));

  useEffect(() => {
    const update = () => { setMode(readMode()); setChoice(readChoice()); };
    update();
    const observer = new MutationObserver(update);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: [COLOR_MODE_ATTRIBUTE] });
    const media = window.matchMedia?.(DARK);
    media?.addEventListener?.('change', update);
    const onStorage = (e) => { if (e.key === COLOR_MODE_KEY) apply(e.newValue); };
    window.addEventListener('storage', onStorage);
    window.addEventListener(CHANGE, update);
    return () => {
      observer.disconnect();
      media?.removeEventListener?.('change', update);
      window.removeEventListener('storage', onStorage);
      window.removeEventListener(CHANGE, update);
    };
  }, []);

  return { mode, choice, setMode: setColorMode, toggle: () => setColorMode(mode === 'dark' ? 'light' : 'dark') };
}
