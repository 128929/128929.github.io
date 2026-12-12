/* ==== 从这里开始：文章页右侧仅“目录 + 第一张卡片”sticky 的偏移计算与滚动增强 ==== */ 
document.addEventListener('DOMContentLoaded', function () { 
  // 仅文章页运行：URL 含 /posts/ 或存在 #article-container 
  var isPost = (location.pathname.indexOf('/posts/') !== -1) || !!document.getElementById('article-container') 
  if (!isPost) return 

  var aside = document.getElementById('aside-content') 
  var toc = document.getElementById('card-toc') 
  var firstCard = toc ? toc.nextElementSibling : null 
  if (!aside || !toc || !firstCard || !firstCard.classList.contains('card-widget')) return 

  // 在文章页限定样式作用域（避免非文章页受影响） 
  aside.classList.add('sticky-scope') 

  // 基础顶部偏移（可按导航高度调整） 
  var baseTop = 96 
  aside.style.setProperty('--aside-sticky-top', baseTop + 'px') 

  // 计算目录卡片高度并写入 CSS 变量，确保第二块 top = aside-top + 目录高度 
  function computeOffsets() { 
    // 目录卡片整体高度（包含标题与内边距） 
    var h = toc.getBoundingClientRect().height 
    aside.style.setProperty('--toc-height', h + 'px') 
  } 

  computeOffsets() 
  window.addEventListener('resize', throttle(computeOffsets, 100)) 
  document.addEventListener('article:rendered', computeOffsets) 

  // 动态文章解析：目录内容变化时重新计算高度 
  try { 
    var mo = new MutationObserver(debounce(computeOffsets, 150)) 
    mo.observe(toc, { childList: true, subtree: true }) 
  } catch (e) {} 

  // 旧浏览器滚动链 fallback：锁定滚轮在这两块容器内（新浏览器由 overscroll-behavior: contain 生效） 
  ;[toc.querySelector('.toc-content') || toc, firstCard].forEach(function (el) { 
    if (!el) return 
    el.addEventListener('wheel', function (e) { 
      var sc = el.scrollHeight > el.clientHeight 
      if (!sc) return 
      var prev = el.scrollTop 
      el.scrollTop += e.deltaY 
      var atEdge = prev === el.scrollTop || el.scrollTop === 0 || (el.scrollTop + el.clientHeight >= el.scrollHeight) 
      if (!atEdge) e.preventDefault() 
    }, { passive: false }) 
  }) 

  // 简易 throttle / debounce（若主题 utils 不存在） 
  function throttle(fn, wait) { 
    var t, last = 0 
    return function () { 
      var now = Date.now() 
      if (now - last >= wait) { last = now; fn() } 
      else { clearTimeout(t); t = setTimeout(function () { last = Date.now(); fn() }, wait - (now - last)) } 
    } 
  } 
  function debounce(fn, wait) { 
    var t 
    return function () { clearTimeout(t); t = setTimeout(fn, wait) } 
  } 
}) 
/* ==== 到这里结束：文章页右侧仅“目录 + 第一张卡片”sticky 的偏移计算与滚动增强 ==== */ 
