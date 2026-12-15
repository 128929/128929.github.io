
// Legacy Butterfly pages share the same navigation and controls as standalone pages.
;(function () {
  if (document.querySelector('script[src^="/custom/js/shell.js"]')) return
  for (const name of ['autumn','forest']) {
    const css=document.createElement('link')
    css.rel='stylesheet'
    css.href='/custom/css/'+name+'.css?v=13'
    document.head.append(css)
  }
  for (const name of ['shell','widgets']) {
    const script=document.createElement('script')
    script.async=false
    script.src='/custom/js/'+name+'.js?v=13'
    document.head.append(script)
  }
})()
