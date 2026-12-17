(() => {
  const root=document.documentElement
  const section=location.pathname.split('/')[1].replace('index.html','')
  const active=['posts','notes','archives','tags','categories'].includes(section)?'blog':
    ['music','gallery','movies','timeline','link','shuoshuo'].includes(section)?'life':section||'home'
  root.dataset.section=section||'home'
  const logo=`<svg viewBox="0 0 32 32" aria-hidden="true" width="27" height="27"><path fill="currentColor" d="M15 31l1-9-10 2 1-3-7-6 3-1-1-6 6 2 1-3 4 6-2-11 4 2 3-4 2 6 4-1-4 10 6-5 1 3 5 1-4 5 2 2-10 2-2 1-1 7z"/></svg>`
  const icon=document.createElement('link')
  icon.rel='icon';icon.href='data:image/svg+xml,'+encodeURIComponent(logo.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg" color="#ffad71"'))
  document.head.append(icon)
  const nav=document.createElement('nav')
  nav.id='forest-bar';nav.setAttribute('aria-label','主导航')
  nav.innerHTML=`<a class="forest-brand" href="/">${logo} Tutu's Blog</a>
    <button id="forest-toggle" aria-controls="forest-links" aria-expanded="false" aria-label="切换菜单"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg></button>
    <div id="forest-links">
      <a data-key="home" href="/">首页</a>
      <div><button data-key="blog" aria-controls="blog-options">博客</button>
        <div id="blog-options" hidden><a href="/archives/">文章与笔记</a><a href="/categories/">技术分类</a><a href="/tags/">标签索引</a></div></div>
      <div><button data-key="life" aria-controls="life-options">生活</button>
        <div id="life-options" hidden><a href="/music/">音乐</a><a href="/gallery/">相册</a><a href="/timeline/">时间轴</a><a href="/link/">友情链接</a></div></div>
      <a data-key="project" href="/project/">项目</a><a data-key="about" href="/about/">关于</a>
      <a data-key="search" href="/search/"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>搜索 <kbd>Ctrl K</kbd></a>
    </div>`
  document.body.prepend(nav)
  root.classList.add('forest-ready')
  nav.querySelector(`[data-key="${CSS.escape(active)}"]`)?.setAttribute('aria-current','page')
  const toggle=nav.querySelector('#forest-toggle'), buttons=nav.querySelectorAll('[data-key][aria-controls]')
  function expand(current){
    for(const b of buttons){b.setAttribute('aria-expanded',String(current===b));b.nextElementSibling.hidden=current!==b}
  }
  function close(){expand();toggle.setAttribute('aria-expanded','false')}
  close()
  toggle.onclick=()=>{const state=toggle.getAttribute('aria-expanded');close();toggle.setAttribute('aria-expanded',String(state==='false'))}
  for(const b of buttons)b.onclick=()=>expand(b.nextElementSibling.hidden?b:null)
  nav.onkeydown=e=>{
    const b=nav.querySelector('[data-key][aria-expanded=true]')
    if(e.key==='Escape'){if(b){expand();b.focus()}else{close();toggle.focus()}}
    if(e.key==='ArrowDown'&&Array.from(buttons).includes(e.target)){e.preventDefault();expand(e.target);e.target.nextElementSibling.firstChild.focus()}
  }
  for(const ev of ['click','focusin'])document.addEventListener(ev,e=>{if(!nav.contains(e.target)||(ev==='click'&&e.target.closest('a,.home-dock')))close()})
  window.addEventListener('pageshow',close)
  window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>35),{passive:true})
  if(!section)return
  root.classList.add('forest-inner')
  const titles={project:'项目与技术探索',archives:'文章与笔记',timeline:'成长时间轴',link:'友情链接',tags:'标签索引'}
  const title=document.querySelector('#page-header.not-home-page h1')
  if(title&&titles[section]&&location.pathname.split('/').filter(Boolean).length===1)title.textContent=titles[section]
  if(section==='project'){
    const hub=document.querySelector('.content-hub')
    const sections=hub.querySelectorAll('.hub-section')
    sections[0].classList.add('featured-work')
    sections[0].querySelector('.hub-card').insertAdjacentHTML('afterbegin',`<a href="/" class="work-art" aria-label="预览博客首页"><strong>Tutu's Blog</strong>${logo}</a>`)
    sections[1].insertAdjacentHTML('afterbegin',`<nav class="work-tabs" aria-label="技术专题筛选"><button aria-pressed="true">全部</button><button aria-pressed="false">机器人</button><button aria-pressed="false">开发工具</button></nav>`)
    const tabs=sections[1].querySelector('.work-tabs')
    sections[1].querySelector('h2').after(tabs)
    const cards=sections[1].querySelectorAll('.hub-card')
    for(const card of cards){
      const link=card.querySelector('a')
      card.dataset.topic=link.pathname.startsWith('/notes/')?'机器人':'开发工具'
      card.querySelector('.hub-meta').textContent=card.querySelector('.hub-meta').textContent.replace('正式文章','文章')
    }
    tabs.onclick=e=>{
      if(!e.target.matches('button'))return
      for(const b of tabs.children)b.setAttribute('aria-pressed',String(b===e.target))
      for(const card of cards)card.hidden=e.target!==tabs.firstChild&&card.dataset.topic!==e.target.textContent
    }
  }
  // Retain old bookmarks without pointing visitors at deleted demo posts.
  const historical=document.querySelector('.article-sort')
  if(historical) window.addEventListener('forest-catalog',({detail})=>{
    const published=new Set(detail.items.map(item=>item.url))
    if([...historical.querySelectorAll('a')].some(link=>published.has(link.pathname)))return
    historical.innerHTML='<p>此历史目录暂无可阅读的文章。</p><a href="/archives/">查看当前文章与笔记 →</a>'
  },{once:true})
})()
