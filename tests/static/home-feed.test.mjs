import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Script } from 'node:vm'

const read = file => readFileSync(new URL('../../' + file, import.meta.url), 'utf8')
const home = read('index.html')
const script = read('custom/js/home.js')
const catalog = JSON.parse(read('content/catalog.json'))

test('home note preview and archive remain available without JavaScript', () => {
  new Script(script, { filename: 'home.js' })
  const section = home.match(/<section[^>]*id="home-notes"[^>]*>([\s\S]*?)<\/section>/)[1]
  const preview = [...section.matchAll(/href="\/notes\/\?file=([^"]+)"/g)].map(m => decodeURIComponent(m[1]))
  const files = catalog.filter(x => x.kind === 'note').map(x => x.url.split('/').pop())
  assert.deepEqual(preview, files.slice(0, 5))
  assert.match(section, /href="\/archives\/"/)
})

test('offline home reading-time counts reflect each published article body', () => {
  const words = new Map([...script.matchAll(/'(\/posts\/[a-z0-9-]+\/)':\s*(\d+)/g)].map(m => [m[1], Number(m[2])]))
  for (const article of catalog.filter(x => x.kind === 'article')) {
    const body = article.bodyUrl ? read(article.bodyUrl.slice(1)) :
      read(article.url.slice(1) + 'index.html')
        .match(/<article[^>]*id="article-container"[^>]*>([\s\S]*?)<\/article>/)[1]
        .replace(/<[^>]+>/g, ' ')
    const count = body.match(/[\u4e00-\u9fff]|[a-zA-Z0-9]+/g).length
    assert.equal(words.get(article.url), count, `Refresh articleWords['${article.url}'] in home.js to ${count}`)
  }
})
