#!/usr/bin/env node
/**
 * Writes the project's theme (okjt.config.js → theme) as a Tailwind 4 @theme
 * block. Run from the app's root, before `vite` and `vite build`:
 *
 *   okjt-theme [--config okjt.config.js] [--out src/okjt-theme.css] [--check] [--check-contrast] [--head]
 *
 * --check writes nothing and fails if the file is out of date (for CI).
 * --check-contrast writes nothing; it checks every text/background pair the
 * kit draws (and the project's own, theme.contrastPairs) against WCAG AA and
 * fails if one is too faint to read, in each colour mode the theme has.
 * --head writes nothing; it prints the lines for the page's <head> (a
 * color-scheme meta tag and, with theme.dark or theme.light, the script that
 * applies a visitor's saved choice before the first paint).
 */
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { compileTheme, themeHead } from '../src/theme.js';
import { checkContrast } from '../src/contrast.js';

const { values } = parseArgs({
  options: {
    config: { type: 'string', default: 'okjt.config.js' },
    out: { type: 'string', default: 'src/okjt-theme.css' },
    check: { type: 'boolean', default: false },
    'check-contrast': { type: 'boolean', default: false },
    head: { type: 'boolean', default: false },
  },
});

const configPath = resolve(values.config);
const outPath = resolve(values.out);
const { default: config } = await import(pathToFileURL(configPath).href);

if (values.head) {
  process.stdout.write(themeHead(config) || '<!-- okjt-theme: the theme sets no colorScheme, dark or light; nothing to add -->\n');
  process.exit(0);
}

if (values['check-contrast']) {
  const results = checkContrast(config);
  const failed = results.filter((r) => !r.ok);
  for (const r of results) {
    console.log(`${r.ok ? 'ok  ' : 'FAIL'} ${r.where.padEnd(9)} ${r.ratio.toFixed(2).padStart(5)} (min ${r.min})  ${r.what}: ${r.fg} on ${r.bg}`);
  }
  if (failed.length) {
    console.error(`okjt-theme: ${failed.length} of ${results.length} colour pairs are below WCAG AA contrast.`);
    process.exit(1);
  }
  console.log(`okjt-theme: all ${results.length} colour pairs meet WCAG AA contrast.`);
  process.exit(0);
}
const css = compileTheme(config);
const current = await readFile(outPath, 'utf8').catch(() => null);

if (values.check) {
  if (current !== css) {
    console.error(`okjt-theme: ${values.out} is out of date with ${values.config}. Run okjt-theme.`);
    process.exit(1);
  }
} else if (current !== css) {
  await writeFile(outPath, css);
  console.log(`okjt-theme: wrote ${values.out}`);
}
