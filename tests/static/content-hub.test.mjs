import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {Script} from 'node:vm'
const root=fileURLToPath(new URL('../../',import.meta.url))
const read=p=>readFileSync(root+p,'utf8')
const catalog=JSON.parse(read('content/catalog.json'))
test('public catalog has unique valid source paths and existing targets',()=>{
  assert.equal(new Set(catalog.map(x=>x.url)).size,catalog.length)
  for(const x of catalog){
    assert.ok(x.title&&x.category&&x.summary)
    assert.match(x.url,x.kind==='note'?/^\/articles\/[a-z0-9-]+\.md$/:/^\/posts\/[a-z0-9-]+\/$/)
    assert.ok(existsSync(root+x.url.slice(1)+(x.kind==='article'?'index.html':'')),x.url)
  }
})
test('archive links include every catalog entry, not missing examples',()=>{
  const html=read('archives/index.html').split('<!-- catalog:start -->')[1].split('<!-- catalog:end -->')[0]
  for(const x of catalog){
    const href=x.kind==='note'?'/notes/?file='+encodeURIComponent(x.url.split('/').pop()):x.url
    assert.ok(html.includes('href="'+href+'"'),href)
  }
  assert.ok(!html.includes('/posts/f0d8e1c0/'))
})
test('content scripts parse and source index is available',()=>{
  for(const p of ['custom/js/content-search.js','custom/js/note-reader.js'])new Script(read(p),{filename:p})
  assert.ok(existsSync(root+'notes/index.html'))
})
