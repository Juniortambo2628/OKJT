import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import { KIT_PROJECTS, PACKAGES, SCREENS, SERVER } from './kit.js';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const read = (dir) => readdirSync(dir, { withFileTypes: true }).map((f) => (f.isDirectory() ? read(`${dir}/${f.name}`) : /\.(jsx?|php|css)$/.test(f.name) ? readFileSync(`${dir}/${f.name}`, 'utf8') : '')).join('\n');
const packages = readdirSync(`${root}packages`).filter((name) => existsSync(`${root}packages/${name}/src`));
const source = packages.map((name) => read(`${root}packages/${name}/src`)).join('\n');
const names = packages.map((name) => ['package.json', 'composer.json'].map((f) => `${root}packages/${name}/${f}`).filter(existsSync).map((f) => readFileSync(f, 'utf8')).join('\n')).join('\n');

test('everything on the kit page is in the kit', () => {
  for (const { code, title } of [...SCREENS, ...SERVER].flatMap((part) => part.items)) {
    for (const name of code) {
      const found = existsSync(`${root}${name}`) || names.includes(`"${name}"`) || new RegExp(`(function|const|class|interface|trait) ${name.replace(/[-/]/g, '\\$&')}\\b`).test(source);
      assert.ok(found, `${title}: ${name}`);
    }
  }
});

test('the packages are named as they are published', () => {
  for (const { title } of PACKAGES) assert.ok(names.includes(`"name": "${title}"`), title);
  assert.equal(PACKAGES.length, packages.length);
});

test('every part has its own address and its picture', () => {
  const parts = [...SCREENS, ...SERVER];
  assert.equal(new Set(parts.map((p) => p.id)).size, parts.length);
  for (const { image, alt } of SCREENS) assert.ok(alt && existsSync(`${root}okjt-app/web/public/assets/images/${image}.webp`), image);
  assert.equal(new Set(KIT_PROJECTS).size, KIT_PROJECTS.length);
});
