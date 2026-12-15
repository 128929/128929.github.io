(() => {
  const $ = s => document.querySelector(s)
  const root = document.documentElement, hero = $('#page-header')
  const motto = $('.home-motto'), original = motto.textContent
  const leaf = $('.autumn-mark svg').cloneNode(true)
  const grid = $('.tutu-quick-grid')
  ;['book-open','layer-group','history','search'].forEach((name,i) => {
    grid.children[i].insertAdjacentHTML('afterbegin', `<i class="fas fa-${name}" aria-hidden="true"></i>`)
  })
  // Inline icons keep the homepage independent of external font requests.
  const icons={
    github:'M9 21v-4C3 18 3 14 2 14m13 7v-4c0-1-.3-1.5-1-2 4-.4 7-2 7-7 0-1-.5-2-1-3 .3-1 .3-2 0-3-2 0-3 .6-4 1a15 15 0 0 0-8 0C7 2.6 6 2 4 2c-.3 1-.3 2 0 3a5 5 0 0 0-1 3c0 5 3 6.6 7 7-.7.5-1 1-1 2',
    rss:'M4 4a16 16 0 0 1 16 16M4 10a10 10 0 0 1 10 10M5 18a1 1 0 1 0 1 1z',user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0',
    'angle-down':'M4 8l8 8 8-8','book-open':'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14','layer-group':'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',history:'M3 5v5h5M3 10a9 9 0 1 1 1 7M12 7v5l4 2',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',leaf:'M4 20L16 8M6 18C-1 4 16 7 21 2c0 14-5 20-15 16Z'
  }
  for(const [name,path] of Object.entries(icons))document.querySelectorAll(`i.fa-${name}`).forEach(i=>{
    i.innerHTML=`<svg aria-hidden="true" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${path}"/></svg>`
  })
  const feed = $('.recent-post-items'), notes = $('#home-notes')
  grid.parentElement.insertAdjacentHTML('afterend', `<div class="feed-nav"><div class="filters" role="group" aria-label="筛选内容">
    <button aria-pressed="true">全部<small></small></button>
    <button aria-pressed="false">技术文章<small></small></button>
    <button aria-pressed="false">学习笔记<small></small></button>
  </div><a href="/archives/">全部归档 <span>→</span></a></div>`)
  const filters = $('.filters')
  function counts(){
    const a=feed.children.length, n=notes.querySelectorAll('a[href^="/notes/"]').length
    filters.querySelectorAll('small').forEach((badge,i)=>badge.textContent=[a+n,a,n][i])
  }
  counts()
  filters.onclick = e => {
    const button=e.target.closest('button')
    if(!button)return
    const index=[...filters.children].indexOf(button)
    filters.style.setProperty('--tab',index)
    filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    feed.hidden=index===2
    notes.hidden=index===1
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      for(const el of [feed,notes])if(!el.hidden)el.animate([{opacity:.45,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230})
    }
    window.dispatchEvent(new Event('scroll'))
  }
  filters.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return
    e.preventDefault()
    const next=filters.children[([...filters.children].indexOf(e.target)+(e.key==='ArrowRight'?1:2))%3]
    next.focus();next.click()
  }
  $('.card-announcement').innerHTML = '<div class="item-headline">技术探索</div><div class="topics"></div>'
  $('.card-custom p').innerHTML = '<span>搭建 NAS 个人数字空间</span><span>整理机器人系统架构笔记</span><span>研究四足机器人运动控制</span>'
  function populate(items,url){
    const list=items.filter(x=>x.kind==='note')
    notes.querySelectorAll('a:not(:last-child)').forEach(a=>a.remove())
    for(const item of list){
      const a=document.createElement('a'), text=document.createElement('span')
      text.textContent=item.title; a.href=url(item); a.append(text,'↗'); notes.lastElementChild.before(a)
    }
    notes.lastElementChild.textContent='浏览完整归档 →'
    counts()
    $('.card-info a[href="#home-notes"] .length-num').textContent=list.length
    $('.card-info a[href="#home-notes"]').onclick=()=>filters.children[2].click()
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const cv=document.createElement('canvas'), ctx=cv.getContext('2d')
  cv.id='autumn-air';cv.setAttribute('aria-hidden','true');hero.insertBefore(cv,$('#site-info'))
  const shape=new Path2D(leaf.querySelector('path').getAttribute('d'))
  const glow=document.createElement('canvas')
  glow.width=glow.height=32
  const brush=glow.getContext('2d'),gradient=brush.createRadialGradient(16,16,0,16,16,16)
  gradient.addColorStop(0,'#fff1c3');gradient.addColorStop(.22,'#ffda82');gradient.addColorStop(.5,'#ffae4544');gradient.addColorStop(1,'#ffae4500')
  brush.fillStyle=gradient;brush.fillRect(0,0,32,32)
  const points=Array.from({length:82},(_,i)=>({leaf:i%8===0,x:Math.random(),y:Math.random(),r:Math.random(),phase:i*2.1}))
  let w,h,raf,last=0,t=0,visible=true,prefs,timer
  function resize(){
    w=hero.clientWidth;h=hero.clientHeight;const ratio=Math.min(devicePixelRatio,1.5)
    cv.width=w*ratio;cv.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
  }
  resize();new ResizeObserver(resize).observe(hero)
  function frame(now){
    raf=requestAnimationFrame(frame)
    if(now-last<32)return
    t+=Math.min(now-last,60)/1000;last=now;ctx.clearRect(0,0,w,h)
    for(const p of points){
      if(!(p.leaf?prefs.leaves:prefs.lights)||w<600&&p.phase>80)continue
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
  window.addEventListener('forest-prefs',e=>{
    const next=e.detail, changed=!prefs||['typing','lights','leaves'].some(k=>prefs[k]!==next[k])
    prefs=next
    if(!prefs.depth||motion.matches)scenery.style.transform=''
    if(changed||motion.matches)animate()
  })
  motion.addEventListener('change',animate)
  window.addEventListener('forest-catalog',e=>populate(e.detail.items,e.detail.url))
  document.addEventListener('visibilitychange',animate)
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;animate()}).observe(hero)
  hero.addEventListener('pointermove',e=>{
    if(!prefs.depth||motion.matches||e.pointerType!=='mouse')return
    scenery.style.transform=`translate3d(${(e.clientX/w-.5)*14}px,${(e.pageY/h-.5)*10}px,0)`
  })
  hero.onpointerleave=()=>scenery.style.transform=''
  const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){e.target.classList.add('arrive');reveal.unobserve(e.target)}
  }))
  document.querySelectorAll('.recent-post-item,.card-widget,.tutu-quick-grid').forEach(el=>reveal.observe(el))
})()
