  const unRefreshFn = () => {
    window.addEventListener('resize', () => {
      adjustMenu(false)
      mobileSidebarOpen && btf.isHidden(document.getElementById('toggle-menu')) && sidebarFn.close()
    })

    const menuMask = document.getElementById('menu-mask')
    menuMask && menuMask.addEventListener('click', () => { sidebarFn.close() })

    clickFnOfSubMenu()
    GLOBAL_CONFIG.islazyloadPlugin && lazyloadImg()
    GLOBAL_CONFIG.copyright !== undefined && addCopyright()

    if (GLOBAL_CONFIG.autoDarkmode) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
        if (btf.saveToLocal.get('theme') !== undefined) return
        e.matches ? handleThemeChange('dark') : handleThemeChange('light')
      })
    }
  }

  const forPostFn = () => {
    addHighlightTool()
    addPhotoFigcaption()
    addJustifiedGallery(document.querySelectorAll('#article-container .gallery-container'))
    runLightbox()
    scrollFnToDo()
    addTableWrap()
    clickFnOfTagHide()
    tabsFn()
  }

  const refreshFn = () => {
    initAdjust()
    justifiedIndexPostUI()

    if (GLOBAL_CONFIG_SITE.pageType === 'post') {
      addPostOutdateNotice()
      GLOBAL_CONFIG.relativeDate.post && relativeDate(document.querySelectorAll('#post-meta time'))
    } else {
      GLOBAL_CONFIG.relativeDate.homepage && relativeDate(document.querySelectorAll('#recent-posts time'))
      GLOBAL_CONFIG.runtime && addRuntime()
      addLastPushDate()
      toggleCardCategory()
    }

    GLOBAL_CONFIG_SITE.pageType === 'home' && scrollDownInIndex()
    scrollFn()

    forPostFn()
    GLOBAL_CONFIG_SITE.pageType !== 'shuoshuo' && btf.switchComments(document)
    openMobileMenu()

    const setRecentOffset = () => {
      const toc = document.getElementById('card-toc')
      const scope = document.querySelector('.openclaw-feishu')
      if (toc && scope) {
        const h = toc.getBoundingClientRect().height
        scope.style.setProperty('--recent-offset', `${96 + h + 16}px`)
      }
    }
    setRecentOffset()
    window.addEventListener('resize', btf.debounce(setRecentOffset, 200))
  }

  btf.addGlobalFn('pjaxComplete', refreshFn, 'refreshFn')
  refreshFn()
  unRefreshFn()

  // btf.getCSS('/css/bg-fog.css').catch(() => {})
  // btf.getScript('/js/bg-fog.js').then(() => {
  //   if (window.bgFog && typeof window.bgFog.init === 'function') window.bgFog.init()
  // }).catch(() => {})

  try {
    var linkIcon = document.querySelector('link[rel="shortcut icon"], link[rel="icon"]')
    if (linkIcon) linkIcon.setAttribute('href', '/img/favicon.ico')
    var appleIcon = document.querySelector('link[rel="apple-touch-icon"]')
    if (appleIcon) appleIcon.setAttribute('href', '/img/butterfly-icon.png')
    var avatarLazy = document.querySelector('#sidebar-menus .avatar-img img')
    if (avatarLazy && GLOBAL_CONFIG.islazyloadPlugin) {
      avatarLazy.setAttribute('data-lazy-src', '/img/butterfly-icon.png')
      avatarLazy.setAttribute('src', '/img/loading.gif')
    }
  } catch (e) {}

  // btf.getCSS('/css/bg-effects.css').catch(() => {})
  // btf.getScript('/js/bg-leaves.js').then(() => {
  //   if (window.bgLeaves && typeof window.bgLeaves.init === 'function') window.bgLeaves.init()
  // }).catch(() => {})

  // 處理 hexo-blog-encrypt 事件
  window.addEventListener('hexo-blog-decrypt', e => {
    forPostFn()
    window.translateFn.translateInitialization()
    Object.values(window.globalFn.encrypt).forEach(fn => {
      fn()
    })
  })
})
