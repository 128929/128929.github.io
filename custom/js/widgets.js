(() => {
  const $=s=>document.querySelector(s),root=document.documentElement
  document.body.insertAdjacentHTML('beforeend', `
    <aside class="home-dock" aria-label="站点工具">
      <button id="find-post" aria-label="搜索" title="搜索 Ctrl + K"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg></button>
      <button id="settings" aria-label="外观设置" title="外观设置"><svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" fill="none"><path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg></button>
      <button id="progress" hidden aria-label="返回顶部"></button>
    </aside>
    <dialog id="finder" aria-label="站内搜索"><button class="dismiss" aria-label="关闭">×</button>
      <input type="search" placeholder="搜索文章、笔记、技术关键词…" aria-label="搜索内容" autocomplete="off">
      <div id="matches"></div><small id="finder-status" role="status"></small>
      <a href="/search/" id="finder-all">按分类查看 →</a>
      <small>↑ ↓ 选择　 Enter 打开　 Esc 关闭</small>
    </dialog>
    <dialog id="appearance" aria-label="外观设置"><button class="dismiss" aria-label="关闭">×</button><h2>外观与动效</h2>
      <label>页面配色<select id="scheme"><option value="night">深夜蓝</option><option value="day">晨雾白</option><option value="auto">跟随系统</option></select></label>
      <label>秋日落叶<input id="leaves" type="checkbox" checked></label>
      <label>金色光点<input id="lights" type="checkbox" checked></label>
      <label>内容区粒子<input id="stars" type="checkbox" checked></label>
      <label>首页彩带（联网加载）<input id="ribbons" type="checkbox"></label>
      <label>鼠标视差<input id="depth" type="checkbox" checked></label>
      <label>打字机签名<input id="typing" type="checkbox" checked></label>
      <label>卡片不透明度<input id="opacity" type="range" min="55" max="98" value="79"></label>
      <label>玻璃模糊<input id="blur" type="range" min="0" max="24" value="12"></label>
      <label>摘要字号<input id="size" type="range" min="13" max="18" value="15"></label>
      <button id="defaults">恢复默认设置</button>
    </dialog>`)
  document.querySelectorAll('.dismiss').forEach(b => {
    b.onclick = () => b.parentNode.close()
    b.parentNode.onclick = e => { if(e.target === b.parentNode && !e.target.matches(':hover')) e.target.close() }
  })
  document.getElementById('forest-bar')?.append(document.querySelector('.home-dock'))
  const finder = $('#finder'), input = $('#finder input'), matches = $('#matches')
  const finderStatus = $('#finder-status'), finderAll = $('#finder-all')
  let search, selected = 0, failed = false, waiting = false
  function select(n) {
    const links = matches.children
    if(!links.length) return
    selected = (n+links.length)%links.length
    for(const a of links) a.classList.toggle('chosen', a===links[selected])
    links[selected].scrollIntoView({block:'nearest'})
  }
  function render(keepSelection = false) {
    if (!finder.open) return
    const previous = keepSelection && matches.children[selected]?.href
    const q = input.value.trim()
    finderAll.href = q ? '/search/?q=' + encodeURIComponent(q) : '/search/'
    matches.replaceChildren()
    if (!search) {
      finderStatus.textContent = failed ? '无法加载目录，请刷新重试。' : '正在加载文章目录…'
      return
    }
    const loading = q && !search.ready
    if (loading && !waiting) {
      waiting = true
      search.loadBodies().then(() => render(true))
    }
    const results = search.find(q)
    for (const item of results) {
      const a = document.createElement('a'), meta = document.createElement('small')
      a.href = search.url(item)
      meta.textContent = (item.kind==='note'?'笔记':'文章')+'  /  '+item.category
      a.append(meta,item.title)
      matches.append(a)
    }
    const summary = results.length ? '找到 ' + results.length + ' 篇' : '没有匹配内容'
    finderStatus.textContent = loading ? '正在搜索正文…' :
      summary + (q && search.failed ? ' · 部分正文未能加载，请刷新重试' : '')
    const position = previous ? [...matches.children].findIndex(link => link.href === previous) : -1
    select(Math.max(0, position))
  }
  function openSearch(query='') {
    finder.showModal(); input.value=query; input.focus(); render()
  }
  input.oninput=()=>render()
  input.onkeydown=e=>{
    if(e.isComposing) return
    if(e.key==='Escape'){ e.preventDefault(); finder.close(); return }
    if(['ArrowUp','ArrowDown','Enter'].includes(e.key)) {
      e.preventDefault()
      if(e.key==='Enter') matches.children[selected]?.click()
      else select(selected+(e.key==='ArrowUp'?-1:1))
    }
  }
  document.addEventListener('keydown', e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k') {
      e.preventDefault(); $('#appearance').close(); openSearch()
    }
  })
  $('#find-post').onclick=()=>openSearch()
  document.querySelectorAll('#forest-bar a[href="/search/"],.tutu-quick-grid a[href="/search/"]').forEach(a=>{
    a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey){e.preventDefault();openSearch()}}
  })
  import('./search-index.mjs?v=16').then(module=>module.getSearchIndex()).then(index=>{
    search=index
    const {items,url}=search
    window.dispatchEvent(new CustomEvent('forest-catalog',{detail:{items,url}}))
    if($('.topics'))for(const label of new Set([...items.map(x=>x.category),'Linux','CAN','MuJoCo'])){
      const b = document.createElement('button')
      b.dataset.topic = ['开发工具','Linux','MuJoCo'].includes(label) ? 'tools' :
        ['嵌入式通信','系统架构','CAN'].includes(label) ? 'systems' : 'general'
      b.textContent = label
      b.onclick = () => openSearch(label)
      $('.topics').append(b)
    }
    if(finder.open)render()
  }).catch(()=>{failed=true;if($('.topics'))$('.topics').textContent='请刷新以加载技术标签';if(finder.open)render()})

  const motion = matchMedia('(prefers-reduced-motion: reduce)'), daylight = matchMedia('(prefers-color-scheme: light)')
  if(!$('.home-motto'))for(const id of ['leaves','lights','depth','typing','ribbons'])$('#'+id).parentElement.hidden=true
  if(!$('#particle-canvas-dynamic')&&!$('#body-wrap'))$('#stars').parentElement.hidden=true
  const options = [...document.querySelectorAll('#appearance input,#scheme')]
  const values = () => Object.fromEntries(options.map(el=>[el.id,el.type==='checkbox'?el.checked:el.value]))
  const defaults=values(), key='tutu.home.v1'
  function restore(data){
    for(const el of options) if(el.id in data) el[el.type==='checkbox'?'checked':'value']=data[el.id]
  }
  try{restore(JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
  let prefs
  function apply(){
    prefs=values()
    root.classList.toggle('morning',prefs.scheme==='day'||prefs.scheme==='auto'&&daylight.matches)
    root.classList.toggle('no-stars',!prefs.stars)
    root.style.setProperty('--glass',prefs.opacity/100);root.style.setProperty('--mist',prefs.blur+'px');root.style.setProperty('--copy',prefs.size+'px')
    if($('.home-motto')){
      const layer=$('#ribbon-layer')
      if(!prefs.ribbons||motion.matches)layer?.remove()
      else if(!layer){
        const frame=document.createElement('iframe')
        frame.id='ribbon-layer';frame.tabIndex=-1;frame.setAttribute('aria-hidden','true');frame.setAttribute('sandbox','allow-scripts')
        frame.srcdoc=`<style>body{margin:0;overflow:hidden}</style><script id="ribbon" src="https://cdn.jsdelivr.net/npm/butterfly-extsrc/dist/canvas-ribbon.min.js" size="150" alpha="0.6" zIndex="-1" mobile="false" data-click="false"></script><script id="fluttering_ribbon" mobile="false" src="https://cdn.jsdelivr.net/npm/butterfly-extsrc/dist/canvas-fluttering-ribbon.min.js"></script>`
        $('#body-wrap').prepend(frame)
      }
    }
    window.dispatchEvent(new CustomEvent('forest-prefs',{detail:prefs}))
  }
  function save(){apply();try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
  $('#appearance').oninput=save;$('#defaults').onclick=()=>{restore(defaults);save()}
  const extras = document.createElement('div')
  extras.className='extras'
  for(const [selector,label] of [['#translateLink','简繁切换'],['#hide-aside-btn','切换侧栏']]){
    if(!$(selector)||selector==='#hide-aside-btn'&&!$('.home-motto'))continue
    const b=document.createElement('button')
    b.textContent=label
    b.onclick=()=>$(selector)?.click()
    extras.append(b)
  }
  $('#defaults').before(extras)
  $('#settings').onclick=()=>$('#appearance').showModal()
  motion.onchange=daylight.onchange=apply;apply()
  const progress=$('#progress')
  function scroll(){
    const n=Math.round(Math.min(1,scrollY/Math.max(1,root.scrollHeight-innerHeight))*100)
    progress.hidden=n<3;progress.textContent=n+'%';progress.style.setProperty('--read',n+'%')
  }
  progress.onclick=()=>window.scrollTo({top:0,behavior:motion.matches?'instant':'smooth'})
  let idle, pending=false
  window.addEventListener('scroll',()=>{
    root.classList.add('in-motion')
    clearTimeout(idle)
    idle=setTimeout(()=>root.classList.remove('in-motion'),160)
    if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;scroll()})}
  },{passive:true});scroll()
})()
