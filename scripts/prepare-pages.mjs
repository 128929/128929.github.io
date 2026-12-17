// Package the checked-in static site. The separate Vite app isn't the Pages site.
import { execFileSync } from 'node:child_process'
import { copyFileSync, lstatSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const output = process.argv[2]
if (!output) throw new Error('Usage: node scripts/prepare-pages.mjs <new output directory>')

const routes = new Set([
  '404', 'about', 'archives', 'categories', 'gallery', 'link', 'movies', 'music',
  'notes', 'posts', 'project', 'search', 'shuoshuo', 'tags', 'timeline'
])
const files = new Set([
  'index.html', '404.html', 'atom.xml', 'search.xml', 'sitemap.xml', 'manifest.json',
  'yun.svg', 'yun.png', 'content/catalog.json'
])
const catalog = JSON.parse(readFileSync(join(root, 'content/catalog.json'), 'utf8'))
for (const item of catalog) {
  const source = item.kind === 'note' ? item.url : item.bodyUrl
  if (source) {
    if (!/^\/articles\/[a-z0-9-]+\.(md|txt)$/.test(source)) throw new Error('Invalid public article path')
    files.add(source.slice(1))
  }
}

const tracked = new Set(execFileSync('git', ['ls-files', '-z'], {cwd: root, encoding: 'utf8'})
  .split('\0').filter(Boolean))
for (const path of tracked) {
  if (path.split('/').some(part => part.startsWith('.'))) continue
  if (routes.has(path.split('/')[0]) && path.endsWith('.html')) files.add(path)
  if (/^(assets|audio|css|custom|fancybox|img|js)\/.+\.(css|js|mjs|woff2?|ttf|svg|png|jpe?g|gif|webp|avif|ico|cur|mp3|ogg|wav)$/i.test(path)) {
    files.add(path)
  }
  if (path === 'CNAME') files.add(path)
}

function requireFile(path) {
  if (!files.has(path) || !tracked.has(path) || !lstatSync(join(root, path)).isFile()) {
    throw new Error('Missing or unpublished site file: ' + path)
  }
}
for (const path of files) requireFile(path)
for (const item of catalog) {
  if (item.kind === 'article') requireFile(item.url.slice(1) + 'index.html')
}
// These dependencies are loaded at runtime rather than declared as HTML tags.
for (const path of ['custom/js/search-index.mjs', 'img/autumn-forest.png', 'notes/index.html', 'search/index.html']) {
  requireFile(path)
}
for (const path of files) {
  if (!path.endsWith('.html')) continue
  const html = readFileSync(join(root, path), 'utf8').replace(/<!--[\s\S]*?-->/g, '')
  for (const [, url] of html.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)\s*=\s*["'](\/[^/"'][^"']*)["']/gi)) {
    const target = decodeURIComponent(url.slice(1).split(/[?#]/)[0])
    if (/\.(css|js|mjs)$/i.test(target)) requireFile(target)
  }
}

// Never mix earlier builds or unrelated files into a deployment.
const directory = resolve(output)
mkdirSync(directory)
for (const path of files) {
  const destination = join(directory, path)
  mkdirSync(dirname(destination), {recursive:true})
  copyFileSync(join(root, path), destination)
}
console.log('Packaged ' + files.size + ' files for GitHub Pages in ' + directory)
