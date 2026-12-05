import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

// Text on an accent fill follows onAccent (white unless a theme sets it), so a
// dark mode with a light accent can put dark text on its buttons. The class
// carries white as its fallback, so a project whose generated theme predates
// onAccent still draws white.
const ON_ACCENT = 'text-[color:var(--color-on-accent,#ffffff)]';

test('no kit component puts plain white text on an accent fill', () => {
  for (const pkg of ['ui', 'site', 'dashboard']) {
    const dir = new URL(`../../${pkg}/src/`, import.meta.url);
    for (const file of readdirSync(dir).filter((f) => /\.jsx?$/.test(f))) {
      const src = readFileSync(new URL(file, dir), 'utf8');
      for (const segment of src.split(/['"`]/)) {
        if (!/bg-accent(?![-/\w])/.test(segment)) continue;
        assert.doesNotMatch(segment, /\btext-white\b/, `${pkg}/src/${file}: ${segment.trim().slice(0, 80)}`);
      }
    }
  }
});

test('the secondary button and the step numbers use onAccent', () => {
  const src = readFileSync(new URL('../src/buttonStyles.js', import.meta.url), 'utf8');
  assert.match(src, new RegExp(`secondary: '[^']*bg-accent ${ON_ACCENT.replace(/[[\]()#,]/g, '\\$&')}`));
  const steps = readFileSync(new URL('../src/StepFlow.jsx', import.meta.url), 'utf8');
  assert.equal(steps.split(ON_ACCENT).length - 1, 2);
});
