import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const manifest = JSON.parse(readFileSync(resolve(root, 'site-src/bundles.json'), 'utf8'))

test('all static bundles match ordered source bytes and JS parses', () => {
  for (const [target, parts] of Object.entries(manifest)) {
    const expected = Buffer.concat(parts.map(part => readFileSync(resolve(root, part))))
    assert.deepEqual(readFileSync(resolve(root, target)), expected, target)
  }
  execFileSync(process.execPath, ['scripts/build-static-assets.mjs', '--check'], { cwd: root })
})
