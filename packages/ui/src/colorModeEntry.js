/**
 * @okjt/ui/color-mode: the light/dark toggle and its hook on their own, so an
 * app without react-hot-toast (an Inertia app such as TenaFi) can show the
 * toggle without pulling in the rest of @okjt/ui:
 *
 *   import { ThemeToggle, useColorMode } from '@okjt/ui/color-mode';
 *
 * Keep this file free of imports from modules that use toasts or motion.
 */
export { default as ThemeToggle } from './ThemeToggle.js';
export { default as useColorMode, setColorMode } from './colorMode.js';
