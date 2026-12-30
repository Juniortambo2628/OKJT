import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as helpers from '../dist/helpers.js'

test('@okjt/ui/helpers exports the chunk-reload helpers', () => {
  assert.equal(typeof helpers.installChunkReload, 'function')
  assert.equal(typeof helpers.isChunkLoadError, 'function')
  assert.equal(typeof helpers.shouldReloadForChunks, 'function')
})

test('@okjt/ui/helpers loads nothing that needs React or toasts', () => {
  for (const file of ['dist/helpers.js', 'dist/chunkReload.js', 'dist/formats.js', 'dist/dates.js', 'dist/undo.js', 'dist/errorReporter.js', 'dist/media.js', 'dist/labelCase.js']) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.doesNotMatch(src, /from ["'](react|react-dom|react-hot-toast|framer-motion|lucide-react)/, file)
    for (const [, dep] of src.matchAll(/from ["']\.\/([^"']+)["']/g)) assert.ok(['chunkReload.js', 'formats.js', 'dates.js', 'undo.js', 'errorReporter.js', 'media.js', 'labelCase.js'].includes(dep), `${file} imports ./${dep}`)
  }
})

test('@okjt/ui/color-mode exports the toggle and its hook', async () => {
  const entry = await import('../dist/colorModeEntry.js')
  assert.equal(typeof entry.ThemeToggle, 'function')
  assert.equal(typeof entry.useColorMode, 'function')
  assert.equal(typeof entry.setColorMode, 'function')
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'))
  assert.equal(pkg.exports['./color-mode'], './dist/colorModeEntry.js')
})

test('@okjt/ui/color-mode loads nothing that needs toasts or motion', () => {
  const allowed = { 'dist/colorModeEntry.js': ['ThemeToggle.js', 'colorMode.js'], 'dist/ThemeToggle.js': ['colorMode.js'], 'dist/colorMode.js': ['theme.js'], 'dist/theme.js': ['colors.js', 'contours.js', 'ramps.js'], 'dist/contours.js': [], 'dist/colors.js': [], 'dist/ramps.js': [] }
  for (const [file, deps] of Object.entries(allowed)) {
    const src = readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
    assert.doesNotMatch(src, /from ["'](react-hot-toast|framer-motion)/, file)
    for (const [, dep] of src.matchAll(/from ["']\.\/([^"']+)["']/g)) assert.ok(deps.includes(dep), `${file} imports ./${dep}`)
    for (const [, pkg] of src.matchAll(/from ["']([^."'][^"']*)["']/g)) assert.ok(['react', 'react/jsx-runtime', 'lucide-react'].includes(pkg), `${file} imports ${pkg}`)
  }
})
