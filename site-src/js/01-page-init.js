// 维护索引（保持现有执行顺序，不在此阶段合并重复初始化）：
// 1. DOM 就绪：页脚、阅读时间、返回顶部、复制、图片及文章目录
// 2. 文章阅读进度、目录跟随与侧栏偏移
// 3. 站点运行时间与侧栏滚动增强
// 4. 文章数量驱动的粒子背景
// 5. 搜索入口与侧栏展开脚本加载
// 注意：主题 main.js 与 PJAX 也参与页面初始化，修改事件绑定前须回归切页。
// 自定义JavaScript功能

// 页面加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
  // 添加页脚心跳效果
  const footer = document.getElementById('footer');
  if (footer) {
    const copyright = footer.querySelector('.copyright');
    if (copyright) {
      const text = copyright.innerHTML;
      const newText = text.replace('❤️', '<span id="animate">❤️</span>');
      copyright.innerHTML = newText;
    }
  }

  // 添加文章阅读时间估计
  const postInfo = document.querySelector('.post-info');
  if (postInfo) {
    const articleContent = document.getElementById('article-container');
    if (articleContent) {
      const wordCount = articleContent.innerText.trim().replace(/\s+/g, ' ').split(' ').length;
      const readingTime = Math.ceil(wordCount / 400); // 假设阅读速度为每分钟400字
      
      const timeInfo = document.createElement('div');
      timeInfo.className = 'post-meta-item';
      timeInfo.innerHTML = `<i class="fas fa-clock"></i> <span>${readingTime} 分钟</span>`;
      
      postInfo.appendChild(timeInfo);
    }
  }

  // 添加返回顶部平滑滚动
  const backToTop = document.getElementById('go-up');
  if (backToTop) {
    backToTop.addEventListener('click', function(e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 添加代码块复制成功提示
  const copyButtons = document.querySelectorAll('.copy-button');
  copyButtons.forEach(button => {
    const originalTitle = button.getAttribute('title') || '复制';
    button.addEventListener('click', function() {
      button.setAttribute('title', '复制成功！');
      setTimeout(() => {
        button.setAttribute('title', originalTitle);
      }, 1500);
    });
  });

  // 添加图片点击放大效果（如果没有使用fancybox）
  const images = document.querySelectorAll('#article-container img:not(.no-lightbox)');
  images.forEach(img => {
    if (!img.parentNode.classList.contains('fancybox')) {
      img.addEventListener('click', function() {
        const overlay = document.createElement('div');
        overlay.style.position = 'fixed';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        overlay.style.display = 'flex';
        overlay.style.justifyContent = 'center';
        overlay.style.alignItems = 'center';
        overlay.style.zIndex = '9999';
        overlay.style.cursor = 'zoom-out';

        const imgClone = document.createElement('img');
        imgClone.src = img.src;
        imgClone.style.maxWidth = '90%';
        imgClone.style.maxHeight = '90%';
        imgClone.style.objectFit = 'contain';

        overlay.appendChild(imgClone);
        document.body.appendChild(overlay);

        overlay.addEventListener('click', function() {
          document.body.removeChild(overlay);
        });
      });
    }
  });

  const missingCovers = document.querySelectorAll('img[data-lazy-src="/img/butterfly-cover.jpg"]');
  missingCovers.forEach(img => {
    img.setAttribute('data-lazy-src', '/img/placeholder.jpg');
  });

  const header = document.getElementById('page-header');
  if (
    header && /butterfly-top\.jpg/.test(header.style.backgroundImage) &&
    typeof window.GLOBAL_CONFIG_SITE !== 'undefined' &&
    window.GLOBAL_CONFIG_SITE.pageType === 'home'
  ) {
    header.style.backgroundImage = "url('/img/autumn-forest.png')";
  }

  const html = document.documentElement;
  html.classList.remove('hide-aside');
  try { localStorage.removeItem('aside-status'); } catch (e) {}
  const removeHrefs = ['/posts/f0d8e1c0/','/posts/d85c4342/','/posts/68534d0c/','/posts/4a17b156/','/posts/5c2fafc7/','/2025/08/23/第一篇文章/','/2025/08/23/hello-world/'];
  document.querySelectorAll('a[href]').forEach(a => {
    const href = a.getAttribute('href') || '';
    if (removeHrefs.some(h => href.includes(h))) {
      const item = a.closest('.recent-post-item, .article-item, .post-item, li, .card, .block');
      if (item) item.remove();
    }
  });
  const homeItems = document.querySelectorAll('#recent-posts .recent-post-item');
  const countEl = document.querySelector('#sidebar .site-data a[href="/archives/"] .length-num');
  if (countEl) countEl.textContent = String(homeItems.length);

  const recentList = document.querySelector('#recent-posts .recent-post-items');
  if (recentList && !document.querySelector('a.article-title[href="/posts/openclaw-feishu/"]')) {
    const item = document.createElement('div');
    item.className = 'recent-post-item';
    item.innerHTML = `
      <div class="post_cover left">
        <a href="/posts/openclaw-feishu/" title="在 Linux 上从零搭建 OpenClaw + 飞书机器人，并跑通代理（Clash/Mihomo）：完整教程与踩坑修复">
          <img class="post-bg" src="/img/loading.gif" data-lazy-src="/img/butterfly-icon.png" onerror="this.onerror=null;this.src='/img/404.jpg'" alt="OpenClaw + 飞书教程">
        </a>
      </div>
      <div class="recent-post-info">
        <a class="article-title" href="/posts/openclaw-feishu/" title="在 Linux 上从零搭建 OpenClaw + 飞书机器人，并跑通代理（Clash/Mihomo）：完整教程与踩坑修复">在 Linux 上从零搭建 OpenClaw + 飞书机器人，并跑通代理（Clash/Mihomo）：完整教程与踩坑修复</a>
        <div class="article-meta-wrap">
          <span class="post-meta-date"><i class="far fa-calendar-alt"></i><span class="article-meta-label">发表于</span><time datetime="2026-02-20T00:00:00.000Z" title="发表于 2026-02-20 00:00:00">2026-02-20</time></span>
          <span class="article-meta"><span class="article-meta-separator">|</span><i class="fas fa-inbox"></i><a class="article-meta__categories" href="/categories/%E6%95%99%E7%A8%8B/">教程</a></span>
        </div>
        <div class="content">完整教程：Node/nvm、OpenClaw、飞书插件安装与修复、Gateway 启停、代理配置（Clash/Mihomo）、Wayland 权限与一键验收脚本。</div>
      </div>
    `;
    recentList.prepend(item);
  }

  const asideRecent = document.querySelector('.card-recent-post .aside-list');
  if (asideRecent && !document.querySelector('.card-recent-post .aside-list a.title[href="/posts/openclaw-feishu/"]')) {
    const asideItem = document.createElement('div');
    asideItem.className = 'aside-list-item';
    asideItem.innerHTML = `
      <a class="thumbnail" href="/posts/openclaw-feishu/" title="OpenClaw + 飞书教程">
        <img src="/img/loading.gif" data-lazy-src="/img/butterfly-icon.png" onerror="this.onerror=null;this.src='/img/404.jpg'" alt="OpenClaw + 飞书教程"/>
      </a>
      <div class="content">
        <a class="title" href="/posts/openclaw-feishu/" title="在 Linux 上从零搭建 OpenClaw + 飞书机器人，并跑通代理（Clash/Mihomo）：完整教程与踩坑修复">在 Linux 上从零搭建 OpenClaw + 飞书机器人，并跑通代理（Clash/Mihomo）：完整教程与踩坑修复</a>
        <time datetime="2026-02-20T00:00:00.000Z" title="发表于 2026-02-20 00:00:00">2026-02-20</time>
      </div>
    `;
    asideRecent.prepend(asideItem);
  }
  const countEl2 = document.querySelector('#sidebar .site-data a[href="/archives/"] .length-num');
  const homeItems2 = document.querySelectorAll('#recent-posts .recent-post-item');
  if (countEl2) countEl2.textContent = String(homeItems2.length);
  function initTocFollow(){
    var content=document.getElementById('article-text-body');
    var links=[].slice.call(document.querySelectorAll('#card-toc .toc-content .toc a.toc-link'))
    if(!content||!links.length)return false
    links.forEach(function(a){
      a.addEventListener('click',function(e){
        e.preventDefault()
        var id=decodeURIComponent((a.getAttribute('href')||'').replace('#',''))
        var target=document.getElementById(id)
        if(target)target.scrollIntoView({behavior:'smooth',block:'start'})
      })
    })
    var headingEls=[].slice.call(document.querySelectorAll('#article-text-body h2'))
    var linkMap={}
    links.forEach(function(a){
      var id=(a.getAttribute('href')||'').replace('#','')
      linkMap[id]=a
    })
    var active=null
    var setActive=function(a){
      if(active===a)return
      links.forEach(function(x){x.classList.remove('active')})
      if(a){a.classList.add('active');active=a}
    }
    var io=new IntersectionObserver(function(entries){
      var topEntry=null
      for(var i=0;i<entries.length;i++){
        var en=entries[i]
        if(en.isIntersecting&&(topEntry===null||en.boundingClientRect.top<topEntry.boundingClientRect.top)){
          topEntry=en
        }
      }
      if(topEntry){
        var id=topEntry.target.id
        var a=linkMap[id]
        setActive(a||null)
      }
    },{root:null,rootMargin:'0px 0px -70% 0px',threshold:0})
    headingEls.forEach(function(h){io.observe(h)})
    var tocPercent=document.querySelector('#card-toc .toc-percentage')
    var recentPercent=document.querySelector('.card-recent-post .recent-percentage')
    var updatePercent=function(){
      var docH=document.documentElement.scrollHeight-window.innerHeight
      var t=window.scrollY
      var pct=docH>0?Math.min(100,Math.max(0,Math.round(t/docH*100))):0
      if(tocPercent)tocPercent.textContent=pct+'%'
      if(recentPercent)recentPercent.textContent=pct+'%'
    }
    window.addEventListener('scroll',updatePercent,{passive:true})
    updatePercent()
    return true
  }
  (function waitInit(){ if(!initTocFollow()) setTimeout(waitInit,100); })()

  // 阅读进度条，仅在文章页启用
  try {
    if (window.GLOBAL_CONFIG_SITE && window.GLOBAL_CONFIG_SITE.pageType === 'post') {
      if (!document.getElementById('read-progress')) {
        var rp = document.createElement('div')
        rp.id = 'read-progress'
        rp.innerHTML = '<div class="bar"></div><div class="pct"></div>'
        document.body.appendChild(rp)
      }
      var bar = document.querySelector('#read-progress .bar')
      var pctEl = document.querySelector('#read-progress .pct')
      var update = function() {
        var max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
        var t = window.scrollY || document.documentElement.scrollTop
        var pct = max ? Math.min(100, Math.max(0, Math.round(t / max * 100))) : 0
        if (bar) bar.style.width = pct + '%'
        if (pctEl) pctEl.textContent = pct + '%'
      }
      update()
      window.addEventListener('scroll', (window.btf && btf.throttle ? btf.throttle(update, 100) : update), { passive: true })
      window.addEventListener('resize', (window.btf && btf.debounce ? btf.debounce(update, 100) : update))

      var reInitToc = function () {
        var tocRoot = document.querySelector('#card-toc .toc-content .toc')
        var hasLinks = tocRoot && tocRoot.querySelectorAll('.toc-link').length > 0
        var hasArticle = document.getElementById('article-container')
        if (!hasArticle) return
        if (typeof window.initTocObserver === 'function') {
          window.initTocObserver({ container: '#article-container', tocSelector: '#card-toc .toc-content .toc' })
        } else {
          var links = [].slice.call(document.querySelectorAll('#card-toc .toc-content .toc .toc-link'))
          if (!links.length) return
          var headings = [].slice.call(document.querySelectorAll('#article-container h1,h2,h3,h4,h5,h6'))
          if (!headings.length) return
          var map = {}
          links.forEach(function (a) { var id = (a.getAttribute('href') || '').replace('#', ''); map[id] = a })
          var active = null
          var setActive = function (a) { if (active === a) return; links.forEach(function (x) { x.classList.remove('active') }); if (a) { a.classList.add('active'); active = a } }
          var io = new IntersectionObserver(function (entries) {
            var topEntry = null
            for (var i = 0; i < entries.length; i++) { var en = entries[i]; if (en.isIntersecting && (!topEntry || en.boundingClientRect.top < topEntry.boundingClientRect.top)) topEntry = en }
            if (topEntry) { var id = topEntry.target.id; var a = map[id]; setActive(a || null) }
          }, { root: null, rootMargin: '0px 0px -60% 0px', threshold: 0 })
          headings.forEach(function (h) { if (h.id) io.observe(h) })
          tocRoot.addEventListener('click', function (e) {
            var a = e.target.closest('.toc-link'); if (!a) return; e.preventDefault(); var id = decodeURIComponent((a.getAttribute('href') || '').replace('#', '')); var t = document.getElementById(id); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' })
          })
        }
      }
      reInitToc()

      var target = document.getElementById('article-container')
      if (target) {
        var moHandler = function () { reInitToc(); update() }
        var mo = new MutationObserver((window.btf && btf.debounce) ? btf.debounce(moHandler, 200) : moHandler)
        mo.observe(target, { childList: true, subtree: true })
      }
  document.addEventListener('article:rendered', function () { reInitToc(); update() })
    // 计算并注入 sticky 偏移，保证“目录 + 下面第一块卡片”不重叠
    ;(function computeStickyOffsets(){
      var isPost = (location.pathname.indexOf('/posts/') !== -1) || !!document.getElementById('article-container')
      if (!isPost) return
      var aside = document.getElementById('aside-content')
      var toc = document.getElementById('card-toc')
      if (!aside || !toc) return
      var top = 96
      aside.style.setProperty('--aside-sticky-top', top + 'px')
      function setOffsets(){
        var h = 0
        var headline = toc.querySelector('.item-headline')
        if (headline) h += headline.getBoundingClientRect().height
        h += 24
        aside.style.setProperty('--toc-sticky-offset', h + 'px')
      }
      setOffsets()
      var mo2 = new MutationObserver((window.btf && btf.debounce) ? btf.debounce(setOffsets, 200) : setOffsets)
      mo2.observe(toc, { childList: true, subtree: true })
      document.addEventListener('article:rendered', setOffsets)
    })()
    }
  } catch (e) {}
});

