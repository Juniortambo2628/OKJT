#!/usr/bin/env node
/**
 * Writes the words for link previews and the sitemap where Laravel reads them
 * (okjt/laravel-kit's Site\PageTags). Run from the app's root after the build:
 *
 *   vite build && okjt-seo [--from src/seo.js] [--out dist/seo.json]
 *
 * --from is a module that exports forServer(), or the settings as `seo`.
 * Mkreativity, Naoa and Najenga each had this as scripts/write-seo.mjs.
 */
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const { values } = parseArgs({
  options: { from: { type: 'string', default: 'src/seo.js' }, out: { type: 'string', default: 'dist/seo.json' } },
});

const { forServer, seo } = await import(pathToFileURL(resolve(values.from)).href);
const words = forServer ? forServer() : seo;
if (!words?.pages) {
  console.error(`okjt-seo: ${values.from} exports neither forServer() nor seo with its pages.`);
  process.exit(1);
}
await writeFile(resolve(values.out), JSON.stringify(words));
