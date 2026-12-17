/* Search only the public catalog. User-entered text never becomes HTML. */
;(async function () {
  const query = document.getElementById('hub-query')
  const category = document.getElementById('hub-category')
  const status = document.getElementById('hub-status')
  const results = document.getElementById('hub-results')
  const initial = new URLSearchParams(location.search).get('q')
  if (initial) query.value = initial

  let search, waiting = false
  try {
    const {getSearchIndex} = await import('./search-index.mjs?v=16')
    search = await getSearchIndex()
  } catch {
    status.textContent = '无法加载文章目录，请刷新重试或前往技术博客。'
    return
  }

  function element(tag, text, cls) {
    const e = document.createElement(tag)
    if (text !== undefined) e.textContent = text
    if (cls) e.className = cls
    return e
  }
  function render() {
    const q = query.value.trim()
    const loading = q && !search.ready
    if (loading && !waiting) {
      waiting = true
      search.loadBodies().then(render)
    }
    const list = search.find(q, category.value)
    results.replaceChildren()
    for (const item of list) {
      const card = element('article', undefined, 'hub-card')
      card.append(element('div', item.category + ' · ' + (item.kind === 'note' ? '技术笔记' : '正式文章'), 'hub-meta'))
      const h = element('h3'), a = element('a', item.title)
      a.href = search.url(item)
      h.append(a)
      card.append(h, element('p', item.summary))
      results.append(card)
    }
    const total = search.items.length
    const detail = loading ? '正在搜索正文…' : !search.ready ? '输入关键词可查全文' :
      '正文索引 ' + (total - search.failed) + ' / ' + total + (search.failed ? '（部分正文未能加载，请刷新重试）' : '')
    status.textContent = '结果：' + list.length + ' / ' + total + ' 篇 · ' + detail
    if (!list.length && !loading) results.append(element('p', '没有匹配内容，请尝试其他关键词。', 'hub-muted'))
  }
  for (const name of new Set(search.items.map(item => item.category))) {
    category.append(element('option', name))
  }
  query.addEventListener('input', render)
  category.addEventListener('change', render)
  render()
})()
