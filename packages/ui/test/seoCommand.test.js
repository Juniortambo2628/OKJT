import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const command = fileURLToPath(new URL('../bin/okjt-seo.mjs', import.meta.url))
const run = async (source) => {
  const cwd = await mkdtemp(join(tmpdir(), 'okjt-seo-'))
  await writeFile(join(cwd, 'seo.mjs'), source)
  const { status, stderr } = spawnSync(process.execPath, [command, '--from', 'seo.mjs', '--out', 'seo.json'], { cwd })
  return { status, stderr: stderr.toString(), json: () => readFile(join(cwd, 'seo.json'), 'utf8').then(JSON.parse) }
}

test('okjt-seo writes what forServer gives, or the settings themselves', async () => {
  const given = await run("export const seo = { pages: {} }; export const forServer = () => ({ ...seo, pages: { '/': { title: 'Home' } } })")
  assert.deepEqual(await given.json(), { pages: { '/': { title: 'Home' } } })
  const plain = await run("export const seo = { pages: { '/a': { title: 'A' } } }")
  assert.deepEqual(await plain.json(), { pages: { '/a': { title: 'A' } } })
})

test('okjt-seo fails the build when there is nothing to write', async () => {
  const { status, stderr } = await run('export const words = 1')
  assert.equal(status, 1)
  assert.match(stderr, /exports neither/)
})
