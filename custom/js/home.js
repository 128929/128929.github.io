(() => {
  const $ = s => document.querySelector(s)
  const hero = $('#page-header')
  const motto = $('.home-motto'), original = motto.textContent
  const leaf = $('.autumn-mark svg').cloneNode(true)
  const grid = $('.tutu-quick-grid')
  ;['book-open','notebook','layer-group','history'].forEach((name,i) => {
    grid.children[i].insertAdjacentHTML('afterbegin', `<i class="fas fa-${name}" aria-hidden="true"></i>`)
  })
  // Inline icons keep the homepage independent of external font requests.
  const icons={
    notebook:'M6 3h13v18H6zM4 7h4M4 12h4M4 17h4M11 8h5M11 12h5',
    github:'M9 21v-4C3 18 3 14 2 14m13 7v-4c0-1-.3-1.5-1-2 4-.4 7-2 7-7 0-1-.5-2-1-3 .3-1 .3-2 0-3-2 0-3 .6-4 1a15 15 0 0 0-8 0C7 2.6 6 2 4 2c-.3 1-.3 2 0 3a5 5 0 0 0-1 3c0 5 3 6.6 7 7-.7.5-1 1-1 2',
    rss:'M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10M5 18a1 1 0 1 0 1 1z',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0',
    'angle-down':'M4 8l8 8 8-8','book-open':'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14','layer-group':'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l4 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',leaf:'M4 20L16 8M6 18C-1 4 16 7 21 2c0 14-5 20-15 16Z'
  }
  for(const [name,path] of Object.entries(icons))document.querySelectorAll(`i.fa-${name}`).forEach(i=>{
    i.innerHTML=`<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`
  })
  // Count CJK characters and alphanumeric words offline so the home page never
  // fetches article bodies just to show reading times. See home-feed.test.mjs.
  const articleWords = {
    '/posts/reinforcement-learning-robot-control/': 3658,
    '/posts/openclaw-feishu/': 1839
  }
  const feed = $('.recent-post-items'), notes = $('#home-notes')
  for (const post of feed.querySelectorAll('.recent-post-item')) {
    const words = articleWords[post.querySelector('.article-title').pathname]
    if (!words) continue
    const time = document.createElement('span')
    time.className = 'reading-time'
    time.textContent = `约 ${Math.max(1, Math.round(words / 200))} 分钟`
    post.querySelector('.article-meta-wrap').append(' · ', time)
  }

  // Keep the static feed target available without JavaScript. With filters
  // enabled, jump to the controls so switching categories stays within reach.
  feed.removeAttribute('id')
  feed.insertAdjacentHTML('beforebegin', `<div class="feed-nav" id="home-feed"><div class="filters" role="group" aria-label="筛选内容">
    <button aria-pressed="true">全部<small></small></button>
    <button aria-pressed="false">技术文章<small></small></button>
    <button aria-pressed="false">学习笔记<small></small></button>
  </div><a href="/archives/">全部归档 <span>→</span></a></div>`)
  const filters = $('.filters'), tabs = [...filters.querySelectorAll('button')]
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const limit = 5
  const archive = notes.querySelector('a[href="/archives/"]')
  const actions = document.createElement('div')
  const toggle = document.createElement('button')
  actions.className = 'notes-actions'
  toggle.type = 'button'
  toggle.className = 'notes-toggle'
  toggle.setAttribute('aria-controls', 'home-notes')
  actions.append(toggle, archive)
  notes.append(actions)
  let links = [...notes.querySelectorAll('a[href^="/notes/"]')]
  let selected = 0, expanded = false

  function updateNotes() {
    const preview = selected === 0 && !expanded
    links.forEach((link, i) => { link.hidden = preview && i >= limit })
    toggle.hidden = selected !== 0 || links.length <= limit
    toggle.setAttribute('aria-expanded', String(expanded))
    toggle.textContent = expanded ? '收起笔记' : `展开其余 ${Math.max(0, links.length - limit)} 篇`
    window.dispatchEvent(new Event('scroll'))
  }
  function updateCounts() {
    const a = feed.querySelectorAll('.recent-post-item').length, n = links.length
    filters.querySelectorAll('small').forEach((badge,i) => { badge.textContent = [a+n,a,n][i] })
    updateNotes()
  }
  toggle.onclick = e => {
    expanded = !expanded
    updateNotes()
    if (expanded && e.detail === 0) links[limit].focus()
    if (!expanded && toggle.getBoundingClientRect().top < ($('#forest-bar')?.offsetHeight || 0)) {
      toggle.scrollIntoView({block:'center', behavior:'instant'})
    }
  }
  function select(index) {
    if (index === selected) return
    selected = index
    expanded = false
    filters.style.setProperty('--tab', index)
    tabs.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)))
    feed.hidden = index === 2
    notes.hidden = index === 1
    updateNotes()
    if (!motion.matches) {
      for (const el of [feed, notes]) if (!el.hidden) {
        el.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230})
      }
    }
  }
  const anchors = ['', '#home-feed', '#home-notes']
  tabs.forEach((tab, index) => {
    tab.onclick = () => {
      select(index)
      if (anchors.indexOf(location.hash) > 0) {
        history.replaceState(history.state, '', location.pathname + location.search + anchors[index])
      }
    }
  })
  filters.onkeydown = e => {
    if (!['ArrowLeft','ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const offset = e.key === 'ArrowRight' ? 1 : -1
    const next = tabs[(tabs.indexOf(e.target) + offset + tabs.length) % tabs.length]
    next.focus()
    next.click()
  }
  updateCounts()
  // Reveal the target before native anchor scrolling, even on repeated clicks.
  for (const link of document.querySelectorAll('a[href="#home-feed"],a[href="#home-notes"]')) {
    link.addEventListener('click', e => {
      if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) select(anchors.indexOf(link.hash))
    })
  }
  function followHash() {
    const index = anchors.indexOf(location.hash)
    if (index > 0 && index !== selected) {
      select(index)
      $(location.hash).scrollIntoView({block:'start', behavior:'instant'})
    }
  }
  followHash()
  window.addEventListener('hashchange', followHash)
  $('.card-announcement').innerHTML = '<h2 class="item-headline">技术探索</h2><div class="topics"></div>'
  function populate(items,url){
    links.forEach(link => link.remove())
    links = items.filter(x => x.kind === 'note').map(item => {
      const a=document.createElement('a'), text=document.createElement('span')
      text.textContent=item.title; a.href=url(item); a.append(text,'↗')
      return a
    })
    actions.before(...links)
    archive.textContent = '浏览完整归档 →'
    updateCounts()
    $('.card-info a[href="#home-notes"] .length-num').textContent = links.length
  }
  const cv=document.createElement('canvas'), ctx=cv.getContext('2d')
  cv.id='autumn-air';cv.setAttribute('aria-hidden','true');hero.insertBefore(cv,$('#site-info'))
  const shape=new Path2D(leaf.querySelector('path').getAttribute('d'))
  const glow=document.createElement('canvas')
  glow.width=glow.height=32
  const brush=glow.getContext('2d'),gradient=brush.createRadialGradient(16,16,0,16,16,16)
  gradient.addColorStop(0,'#fff1c3');gradient.addColorStop(.22,'#ffda82');gradient.addColorStop(.5,'#ffae4544');gradient.addColorStop(1,'#ffae4500')
  brush.fillStyle=gradient;brush.fillRect(0,0,32,32)
  const points=Array.from({length:82},(_,i)=>({leaf:i%8===0,x:Math.random(),y:Math.random(),r:Math.random(),phase:i*2.1}))
  let w,h,ratio,raf,last=0,t=0,visible=true,prefs,timer
  let activePoints = []
  function updatePoints(){
    // Filter once per size/preference change, not on every animation frame.
    activePoints = points.filter((p,i) => (w >= 600 || i < 39) && (p.leaf ? prefs?.leaves : prefs?.lights))
  }
  function resize(){
    const width=hero.clientWidth, height=hero.clientHeight
    const scale=Math.min(devicePixelRatio,width < 600 ? 1.25 : 1.5)
    if(w===width && h===height && ratio===scale)return
    w=width; h=height; ratio=scale
    updatePoints()
    cv.width=w*ratio;cv.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  resize();new ResizeObserver(resize).observe(hero)
  function frame(now){
    raf=requestAnimationFrame(frame)
    if(now-last<32)return
    t+=Math.min(now-last,60)/1000;last=now;ctx.clearRect(0,0,w,h)
    for(const p of activePoints){
      const x=(p.x*w+Math.sin(t*.53+p.phase)*28+t*(p.leaf?10:2)+100)%(w+100)-50
      const y=(p.y*h+t*(p.leaf?22:4)*(1+p.r))%(h+60)-30
      ctx.save();ctx.translate(x,y)
      ctx.globalAlpha=(.5+.26*Math.sin(t+p.phase))*(Math.abs(x-w*.5)<210&&Math.abs(y-h*.48)<115?.15:1)
      if(p.leaf){
        ctx.fillStyle=p.r>.5?'#ed843d':'#ffc76b';ctx.rotate(t*.68+p.phase)
        const size=.26+p.r*.43;ctx.scale(size*Math.cos(t+p.phase),size);ctx.translate(-16,-16);ctx.fill(shape)
      }else{
        const radius=3+5*p.r
        ctx.drawImage(glow,-radius,-radius,radius*2,radius*2)
      }
      ctx.restore()
    }
  }
  const phrases=[original,'记录折腾，沉淀成长。','保持热爱，奔赴山海。','Stay curious, keep building.']
  let phrase=0
  function type(erase){
    const full=phrases[phrase]
    motto.textContent=full.slice(0,motto.textContent.length+(erase?-1:1))
    if(!motto.textContent.length){phrase=(phrase+1)%phrases.length;erase=false}
    const done=motto.textContent===full
    timer=setTimeout(()=>type(done||erase),done?4000:erase?65:145)
  }
  function animate(){
    if(!prefs)return
    clearTimeout(timer);cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h)
    const active=visible&&!motion.matches&&!document.hidden
    motto.classList.toggle('typing',active&&prefs.typing)
    phrase=0;motto.textContent=original
    if(active&&prefs.typing)timer=setTimeout(()=>type(true),5000)
    if(active&&(prefs.leaves||prefs.lights))raf=requestAnimationFrame(frame)
  }
  const scenery=document.createElement('div')
  scenery.className='scenery';scenery.setAttribute('aria-hidden','true')
  scenery.style.backgroundImage=hero.style.backgroundImage||"url('/img/autumn-forest.png')"
  hero.prepend(scenery);hero.classList.add('layered')
  let depthFrame, depthX, depthY
  function resetDepth(){
    cancelAnimationFrame(depthFrame)
    depthFrame = null
    scenery.style.transform = ''
  }
  window.addEventListener('forest-prefs',e=>{
    const next=e.detail, changed=!prefs||['typing','lights','leaves'].some(k=>prefs[k]!==next[k])
    prefs=next
    if(!prefs.depth||motion.matches)resetDepth()
    if(changed){updatePoints();animate()}
  })
  motion.addEventListener('change',()=>{if(motion.matches)resetDepth();animate()})
  window.addEventListener('forest-catalog',e=>populate(e.detail.items,e.detail.url))
  document.addEventListener('visibilitychange',animate)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;animate()}).observe(hero)
  hero.addEventListener('pointermove',e=>{
    if(!prefs?.depth||motion.matches||e.pointerType!=='mouse')return
    depthX=(e.clientX/w-.5)*14
    depthY=(e.pageY/h-.5)*10
    if(depthFrame == null)depthFrame = requestAnimationFrame(()=>{
      scenery.style.transform=`translate3d(${depthX}px,${depthY}px,0)`
      depthFrame = null
    })
  })
  hero.onpointerleave=resetDepth
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('arrive');reveal.unobserve(e.target)}
  }))
  document.querySelectorAll('.recent-post-item,.card-widget,.tutu-quick-grid').forEach(el=>reveal.observe(el))
})()
