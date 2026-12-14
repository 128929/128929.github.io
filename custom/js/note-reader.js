/* Read public Markdown notes with a deliberately small, safe renderer.
 * Supports headings, paragraphs, fenced code, simple lists and blockquotes.
 * All source text is inserted as text nodes; raw HTML is never executed.
 */
;(async function () {
  const title=document.getElementById('note-title'), status=document.getElementById('note-status'), body=document.getElementById('note-body'), source=document.getElementById('note-source')
  const file=new URLSearchParams(location.search).get('file')||''
  function add(tag,text,parent=body) { const e=document.createElement(tag);e.textContent=text;parent.append(e);return e }
  function render(md) {
    let code=null, list=null, paragraph=[]
    function flush(){if(paragraph.length){add('p',paragraph.join(' '));paragraph=[]}}
    for(const line of md.replace(/\r\n?/g,'\n').split('\n')){
      if(code!==null){if(/^\s*```\s*$/.test(line)){add('code',code.join('\n'),add('pre',''));code=null}else code.push(line);continue}
      if(/^\s*```/.test(line)){flush();list=null;code=[];continue}
      const h=line.match(/^(#{1,6})\s+(.+)$/)
      if(h){flush();list=null;add('h'+Math.min(6,Math.max(2,h[1].length)),h[2]);continue}
      const li=line.match(/^\s*(?:([-+*])|(\d+)\.)\s+(.+)$/)
      if(li){flush();const tag=li[2]?'ol':'ul';if(!list||list.tagName.toLowerCase()!==tag)list=add(tag,'');add('li',li[3],list);continue}
      list=null
      if(!line.trim()){flush();continue}
      if(/^>\s?/.test(line)){flush();add('blockquote',line.replace(/^>\s?/,''));continue}
      if(/^\s*\|/.test(line)){flush();add('pre',line);continue}
      paragraph.push(line.trim())
    }
    flush()
    if(code!==null)add('code',code.join('\n'),add('pre',''))
  }
  try{
    if(!/^[a-z0-9-]+\.md$/.test(file))throw Error('未指定有效笔记')
    const res=await fetch('/content/catalog.json')
    if(!res.ok)throw Error('目录不可用')
    const catalog=await res.json()
    const entry=catalog.find(x=>x.kind==='note'&&x.url==='/articles/'+file)
    if(!entry)throw Error('未找到公开笔记')
    const r=await fetch(entry.url)
    if(!r.ok)throw Error('笔记不可用')
    title.textContent=entry.title;document.title=entry.title+" | Tutu's Blog"
    source.href=entry.url;source.hidden=false
    const md=await r.text()
    render(md.replace(/^# [^\r\n]+(?:\r?\n|$)/,''))
    status.textContent=entry.category+' · Markdown 阅读模式（复杂格式可查看原文）'
  }catch(e){status.textContent='无法读取该笔记，请返回技术博客选择文章。'}
})()
