/* Search only the public catalog. Use textContent, never interpolate user input into HTML. */
;(async function () {
  const query = document.getElementById('hub-query')
  const category = document.getElementById('hub-category')
  const status = document.getElementById('hub-status')
  const results = document.getElementById('hub-results')
  let items = [], completed = 0, failed = 0
  const allowed = x => x && typeof x.title === 'string' && typeof x.category === 'string' && typeof x.summary === 'string' && typeof x.url === 'string' && (
    (x.kind === 'article' && /^\/posts\/[a-z0-9-]+\/$/.test(x.url)) ||
    (x.kind === 'note' && /^\/articles\/[a-z0-9-]+\.md$/.test(x.url)))
  function element(tag, text, cls) {
    const e = document.createElement(tag)
    if (text !== undefined) e.textContent = text
    if (cls) e.className = cls
    return e
  }
  function render() {
    const terms = query.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const list = items.filter(x => !category.value || x.category === category.value).map(x => {
      const title = x.title.toLowerCase()
      const meta = (x.category + ' ' + x.summary).toLowerCase()
      const body = (x.body || '').toLowerCase()
      if (!terms.every(t => title.includes(t) || meta.includes(t) || body.includes(t))) return null
      return { x, score: terms.reduce((n,t) => n + (title.includes(t) ? 8 : 0) + (meta.includes(t) ? 3 : 0) + (body.includes(t) ? 1 : 0), 0) }
    }).filter(Boolean).sort((a,b) => b.score-a.score)
    results.replaceChildren()
    for (const {x} of list) {
      const card = element('article',undefined,'hub-card')
      card.append(element('div',x.category+' · '+(x.kind==='note'?'技术笔记':'正式文章'),'hub-meta'))
      const h = element('h3'), a = element('a',x.title)
      a.href = x.kind==='note' ? '/notes/?file='+encodeURIComponent(x.url.split('/').pop()) : x.url
      h.append(a); card.append(h,element('p',x.summary)); results.append(card)
    }
    status.textContent = '结果：'+list.length+' / '+items.length+' 篇 · 正文索引 '+(completed-failed)+' / '+items.length+(completed<items.length?'（加载中）':failed?'（部分正文不可用，仍可按标题搜索）':'')
    if (!list.length) results.append(element('p','没有匹配内容，请尝试其他关键词。','hub-muted'))
  }
  query.addEventListener('input',render)
  category.addEventListener('change',render)
  const initial = new URLSearchParams(location.search).get('q')
  if (initial) query.value = initial
  try {
    const response = await fetch('/content/catalog.json')
    if (!response.ok) throw Error('目录不可用')
    const data = await response.json()
    items = data.filter(allowed).map(x=>({...x,body:''}))
    for (const name of [...new Set(items.map(x=>x.category))]) {
      const opt = element('option',name); opt.value=name; category.append(opt)
    }
    render()
    // At most four simultaneous downloads; individual failures do not disable search.
    let next=0
    async function worker() {
      while(next<items.length) {
        const x=items[next++]
        try {
          const r=await fetch(x.url)
          if(!r.ok) throw Error('正文不可用')
          const raw=await r.text()
          if(x.kind==='note') x.body=raw
          else {
            const parsed=new DOMParser().parseFromString(raw,'text/html')
            const article=parsed.querySelector('#article-container, .article-content, article, main')
            if(!article) throw Error('正文容器不存在')
            article.querySelectorAll('script,style').forEach(e=>e.remove())
            x.body=article.textContent
          }
        } catch(e) { failed++ }
        completed++; render()
      }
    }
    await Promise.all(Array.from({length:Math.min(4,items.length)},worker))
  } catch(e) { status.textContent='无法加载文章目录，请直接进入技术博客。' }
})()
