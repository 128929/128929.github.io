import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const cwd=fileURLToPath(new URL('../../',import.meta.url))
const read=file=>readFileSync(cwd+file,'utf8')
test('section pages are up to date',()=>execFileSync(process.execPath,['scripts/build-sections.mjs'],{cwd}))
test('main navigation targets and lightweight section assets exist',()=>{
 const pages=['','archives','tags','categories','gallery','gallery/scenery','music','link','timeline','about','search','notes','project','categories/robot-visualization-tools']
 for(const page of pages){
  const html=read((page?page+'/':'')+'index.html').replace(/<!--[^]*?-->/g,'')
  assert.match(html,/custom\/js\/shell\.js/)
  for(const [,url] of html.matchAll(/\b(?:href|src)=\s*["'](\/(?!\/)[^"']*)["']/g)){
   const u=new URL(url,'https://local.test'),path=decodeURIComponent(u.pathname).slice(1)
   assert.ok(existsSync(cwd+path),page+' → '+url)
   if(u.pathname==='/notes/')assert.ok(existsSync(cwd+'articles/'+u.searchParams.get('file')),url)
  }
 }
})
