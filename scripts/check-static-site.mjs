import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
  .split('\0').filter(Boolean)
const pages = tracked.filter(path => path.endsWith('.html'))
const missing = new Set()
let checked = 0

for (const page of pages) {
  const file = resolve(root, page)
  if (!existsSync(file)) {
    missing.add(page + ' (tracked HTML missing)')
    continue
  }
  const html = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  const tags = html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["']([^"']+)["'][^>]*>/gi)
  for (const [, url] of tags) {
    if (!url.startsWith('/') || url.startsWith('//') || !/\.(?:css|js|mjs)(?:[?#]|$)/i.test(url)) continue
    checked++
    let path
    try {
      path = decodeURIComponent(url.split(/[?#]/)[0].slice(1))
    } catch {
      missing.add(page + ' -> invalid URL: ' + url)
      continue
    }
    if (path.split('/').includes('..') || path.includes('\\')) {
      missing.add(page + ' -> unsupported path: ' + url)
      continue
    }
    const asset = resolve(root, path)
    if (!existsSync(asset) || !statSync(asset).isFile()) missing.add(page + ' -> ' + url)
  }
}

console.log('Static HTML pages: ' + pages.length + '; root CSS/JS references: ' + checked)
for (const item of [...missing].sort()) console.error(item)
console.log('Missing or invalid references: ' + missing.size)
if (missing.size || !pages.length) process.exitCode = 1
