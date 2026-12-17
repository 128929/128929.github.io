import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const read = path => readFileSync(new URL('../..' + path, import.meta.url), 'utf8')
const catalog = JSON.parse(read('/content/catalog.json'))
const note = (name, summary = '') => ({
  kind: 'note', title: name, category: '笔记', summary, url: '/articles/' + name + '.md'
})

test('both views can reuse one lazy public body index, including text-backed articles', async t => {
  const {getSearchIndex} = await import('../../custom/js/search-index.mjs?catalog')
  const sources = catalog.filter(item => item.kind === 'note' || item.bodyUrl)
  const requests = []
  let active = 0, peak = 0
  t.mock.method(globalThis, 'fetch', async path => {
    requests.push(path)
    if (path === '/content/catalog.json') return Response.json(sources)
    peak = Math.max(peak, ++active)
    await new Promise(resolve => setImmediate(resolve))
    active--
    return new Response(read(path))
  })
  const [dialog, page] = await Promise.all([getSearchIndex(), getSearchIndex()])
  assert.equal(dialog, page)
  assert.deepEqual(requests, ['/content/catalog.json'])
  assert.equal(dialog.ready, false)
  assert.deepEqual(dialog.find('为什么记录'), [])
  await Promise.all([dialog.loadBodies(), page.loadBodies()])
  await page.loadBodies()
  assert.equal(peak, 4)
  assert.equal(dialog.ready, true)
  assert.equal(dialog.failed, 0)
  assert.equal(requests.length, sources.length + 1)
  assert.equal(new Set(requests).size, requests.length)
  const expected = sources.filter(item => read(item.bodyUrl || item.url).includes('为什么记录'))
  assert.ok(expected.length > 0)
  assert.deepEqual(dialog.find('为什么记录'), expected)
  assert.match(dialog.url(expected[0]), /^\/notes\/\?file=[a-z0-9-]+\.md$/)
  const [article] = page.find('OPENCLAW  安装 Node 并切换使用', '开发工具')
  assert.equal(page.url(article), '/posts/openclaw-feishu/')
  assert.deepEqual(page.find('OPENCLAW 安装 Node 并切换使用', '其他'), [])
})

test('one broken body retains its metadata, and unlisted paths are not requested', async t => {
  const {getSearchIndex} = await import('../../custom/js/search-index.mjs?fallback')
  const records = [
    note('one'), note('two', 'robot'), note('robot'),
    {...note('bad'), url: 'https://example.org/bad.md'},
    {...note('private'), url: '/articles/../private.md'}
  ]
  const requested = []
  t.mock.method(globalThis, 'fetch', async path => {
    if (path === '/content/catalog.json') return Response.json(records)
    requested.push(path)
    if (path === '/articles/two.md') return new Response('', {status: 404})
    return new Response('A robot')
  })
  const index = await getSearchIndex()
  await index.loadBodies()
  assert.equal(index.failed, 1)
  assert.deepEqual(requested, records.slice(0,3).map(x => x.url))
  assert.deepEqual(index.find('RoBoT').map(x => x.title), ['robot', 'two', 'one'])
  assert.deepEqual(index.find('one robot').map(x => x.title), ['one'])
})
