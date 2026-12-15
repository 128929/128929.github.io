/* ==== 从这里开始：动态粒子背景（数量对应文章总数） ==== */
;(function () {
  var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

  // 防止重复初始化
  if (document.getElementById('particle-canvas-dynamic')) return

  var canvas = document.createElement('canvas')
  canvas.id = 'particle-canvas-dynamic'
  // 样式：固定在底层，不阻挡点击
  canvas.style.cssText = [
    'position:fixed', 'inset:0', 'width:100vw', 'height:100vh',
    'z-index:0', 'pointer-events:none'
  ].join(';')
  canvas.setAttribute('aria-hidden', 'true')
  var ctx = canvas.getContext('2d', { alpha: true })
  if (!ctx) return

  // Mount above the wrapper's background, below its content.
  var host = document.getElementById('body-wrap') || document.body
  if (host.id === 'body-wrap') host.classList.add('has-particle-background')
  host.insertBefore(canvas, host.firstChild)
  var dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))
  var w = 0, h = 0, raf = 0
  var ps = []
  var mouse = { x: -9999, y: -9999, active: false }

  // 获取文章数量
  function getPostCount() {
    // 尝试从侧边栏获取
    var el = document.querySelector('.site-data .length-num') ||
             document.querySelector('.site-data a[href*="archives"] .length-num')
    if (el) {
      var num = parseInt(el.innerText.trim(), 10)
      if (!isNaN(num) && num > 0) return num
    }
    // 默认回退值（如果没找到 DOM）
    return 50
  }

  function isMobile() { return window.innerWidth <= 900 }

  function getConfig() {
    var mobile = isMobile()
    // 获取真实文章数量
    var count = getPostCount()

    // 如果文章数量太少（比如小于15），为了避免背景太空，可以设置一个倍数，或者就保持真实数量
    // 用户要求“对应上”，所以这里优先用真实数量。
    // 但为了不让屏幕太黑，如果数量很少，我们会自动增加连线距离和粒子大小

    // 动态调整连线距离：粒子越少，连线距离越长，确保能连起来
    // 屏幕面积 / 粒子数 = 每个粒子占据的平均面积
    // 连线距离应该略大于平均间距
    var area = window.innerWidth * window.innerHeight
    var avgArea = area / (count || 1)
    var avgDist = Math.sqrt(avgArea)
    var linkDist = Math.max(150, avgDist * 1.3) // 至少150，或者根据密度自动算

    return {
      count: count,
      speed: mobile ? 0.4 : 0.6,
      radius: mobile ? 2 : 3, // 粒子稍大一点
      linkDist: linkDist,
      mouseDist: mobile ? 180 : 250,
      // 颜色配置
      dot: 'rgba(170, 200, 255, 0.8)',
      line: 'rgba(140, 180, 255, 0.25)',
      mouseLine: 'rgba(170, 210, 255, 0.45)'
    }
  }

  var C = getConfig()

  function rand(min, max) { return Math.random() * (max - min) + min }

  function resize() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1))
    w = Math.floor(window.innerWidth)
    h = Math.floor(window.innerHeight)
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    C = getConfig()
    initParticles(true)
  }

  function initParticles(keep) {
    var target = C.count
    // 总是重置粒子，以确保数量准确
    if (!keep || ps.length !== target) {
      ps = []
      for (var i = 0; i < target; i++) {
        ps.push({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-C.speed, C.speed),
          vy: rand(-C.speed, C.speed)
        })
      }
    }
  }

  var enabled = true, lastFrame = 0
  function step(now) {
    if (!enabled) return
    if (now && now - lastFrame < 32) {
      raf = requestAnimationFrame(step)
      return
    }
    lastFrame = now || 0
    ctx.clearRect(0, 0, w, h)

    // 绘制背景微光（可选）
    // var g = ctx.createRadialGradient(w * 0.5, h * 0.5, 0, w * 0.5, h * 0.5, Math.max(w, h))
    // g.addColorStop(0, 'rgba(30, 50, 90, 0.05)')
    // g.addColorStop(1, 'rgba(0, 0, 0, 0)')
    // ctx.fillStyle = g
    // ctx.fillRect(0, 0, w, h)

    // 绘制连线
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i]
      for (var j = i + 1; j < ps.length; j++) {
        var q = ps[j]
        var dx = p.x - q.x
        var dy = p.y - q.y
        var dist2 = dx * dx + dy * dy
        var maxD = C.linkDist
        if (dist2 < maxD * maxD) {
          var alpha = 1 - Math.sqrt(dist2) / maxD
          ctx.strokeStyle = C.line.replace('0.25', String(0.05 + alpha * 0.3))
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(q.x, q.y)
          ctx.stroke()
        }
      }
    }

    // 鼠标互动
    if (mouse.active) {
      for (var k = 0; k < ps.length; k++) {
        var r = ps[k]
        var dx = r.x - mouse.x
        var dy = r.y - mouse.y
        var dist2 = dx * dx + dy * dy
        var maxD = C.mouseDist
        if (dist2 < maxD * maxD) {
          var alpha = 1 - Math.sqrt(dist2) / maxD
          ctx.strokeStyle = C.mouseLine.replace('0.45', String(0.1 + alpha * 0.5))
          ctx.beginPath()
          ctx.moveTo(mouse.x, mouse.y)
          ctx.lineTo(r.x, r.y)
          ctx.stroke()
        }
      }
    }

    // 绘制粒子
    ctx.fillStyle = C.dot
    for (var i = 0; i < ps.length; i++) {
      var p = ps[i]
      if (!reducedMotion) {
        p.x += p.vx
        p.y += p.vy
      }

      // 边界反弹
      if (p.x < 0) { p.x = 0; p.vx *= -1 }
      else if (p.x > w) { p.x = w; p.vx *= -1 }
      if (p.y < 0) { p.y = 0; p.vy *= -1 }
      else if (p.y > h) { p.y = h; p.vy *= -1 }

      ctx.beginPath()
      ctx.arc(p.x, p.y, C.radius, 0, Math.PI * 2)
      ctx.fill()
    }

    if (!reducedMotion) raf = requestAnimationFrame(step)
  }

  // 事件监听
  function setMouse(x, y, active) {
    mouse.x = x
    mouse.y = y
    mouse.active = active
  }

  if (!reducedMotion) {
  window.addEventListener('mousemove', function (e) { setMouse(e.clientX, e.clientY, true) })
  window.addEventListener('mouseleave', function () { setMouse(-9999, -9999, false) })

  // 触摸支持
  window.addEventListener('touchstart', function(e){
    if(e.touches[0]) setMouse(e.touches[0].clientX, e.touches[0].clientY, true)
  }, {passive: true})
  window.addEventListener('touchmove', function(e){
    if(e.touches[0]) setMouse(e.touches[0].clientX, e.touches[0].clientY, true)
  }, {passive: true})
  window.addEventListener('touchend', function(){ setMouse(-9999, -9999, false) })
  }

  var timer = 0
  window.addEventListener('resize', function () {
    clearTimeout(timer)
    timer = setTimeout(function () {
      resize()
      if (reducedMotion) step()
    }, 200)
  })

  function start() {
    resize()
    cancelAnimationFrame(raf)
    step()
  }

  var covered = false
  function syncDrawing() {
    var next = !covered && !document.hidden && !document.documentElement.classList.contains('no-stars')
    if (enabled === next) return
    enabled = next
    cancelAnimationFrame(raf)
    if (enabled && w) step()
  }
  if (document.documentElement) {
    syncDrawing()
    window.addEventListener('forest-prefs', syncDrawing)
    document.addEventListener('visibilitychange', syncDrawing)
    var cover = document.querySelector('#page-header.full_page')
    if (cover && window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        covered = entries[0].intersectionRect.height >= window.innerHeight - 2
        syncDrawing()
      }, {threshold: [0, 0.99, 1]}).observe(cover)
    }
  }

  // 确保 DOM 加载后能获取到文章数量
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start)
  } else {
    // 稍微延迟以确保侧边栏已渲染
    setTimeout(start, 100)
  }
})()
/* ==== 到这里结束：动态粒子背景 ==== */
