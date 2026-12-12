import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Script } from 'node:vm'

const root = fileURLToPath(new URL('../', import.meta.url))
const args = process.argv.slice(2)
if (args.length > 1 || (args.length && !['--check', '--write'].includes(args[0]))) {
  console.error('Usage: node scripts/build-static-assets.mjs [--check|--write]')
  process.exit(2)
}

const write = args[0] === '--write'
const manifest = JSON.parse(readFileSync(resolve(root, 'site-src/bundles.json'), 'utf8'))
let failed = false

// Validate and assemble all bundles before writing any of them.
const bundles = Object.entries(manifest).map(([target, parts]) => {
  const content = Buffer.concat(parts.map(part => readFileSync(resolve(root, part))))
  if (target.endsWith('.js')) new Script(content.toString('utf8'), { filename: target })
  return { target, content }
})

for (const { target, content } of bundles) {
  const destination = resolve(root, target)
  let current
  try {
    current = readFileSync(destination)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }

  if (current && current.equals(content)) {
    console.log('UNCHANGED ' + target)
  } else if (write) {
    writeFileSync(destination, content)
    console.log('UPDATED ' + target)
  } else {
    console.error('OUT OF SYNC ' + target + ' — run npm run build:static')
    failed = true
  }
}

if (failed) process.exitCode = 1
