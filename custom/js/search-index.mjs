// Both search views import this module, so they share the catalog and the first
// full-text request, including when a dialog opens on the search page itself.
let index
export function getSearchIndex() {
  return index ??= loadCatalog()
}

function allowed(item) {
  if (!item || !['title', 'category', 'summary', 'url'].every(k => typeof item[k] === 'string')) return false
  if (item.kind === 'note') return /^\/articles\/[a-z0-9-]+\.md$/.test(item.url)
  return item.kind === 'article' && /^\/posts\/[a-z0-9-]+\/$/.test(item.url)
}

function url(item) {
  return item.kind === 'note' ? '/notes/?file=' + encodeURIComponent(item.url.split('/').pop()) : item.url
}

async function readBody(item) {
  // Some articles render an external text source only after navigation.
  const source = item.kind === 'article' && typeof item.bodyUrl === 'string' &&
    /^\/articles\/[a-z0-9-]+\.(?:txt|md)$/.test(item.bodyUrl) ? item.bodyUrl : item.url
  const response = await fetch(source)
  if (!response.ok) throw Error('正文不可用')
  const text = await response.text()
  if (source !== item.url || item.kind === 'note') return text
  const doc = new DOMParser().parseFromString(text, 'text/html')
  const article = doc.querySelector('#article-container, .article-content') || doc.querySelector('article, main')
  if (!article) throw Error('正文容器不存在')
  article.querySelectorAll('script, style').forEach(node => node.remove())
  return article.textContent
}

async function loadCatalog() {
  const response = await fetch('/content/catalog.json')
  if (!response.ok) throw Error('目录不可用')
  const data = await response.json()
  const items = data.filter(allowed)
  const rows = items.map(item => ({
    item, title: item.title.toLowerCase(), meta: (item.category + ' ' + item.summary).toLowerCase(), body: ''
  }))
  let loading, next = 0, failed = 0, ready = false

  async function worker() {
    while (next < rows.length) {
      const row = rows[next++]
      try {
        row.body = (await readBody(row.item)).trim().toLowerCase()
        if (!row.body) failed++
      } catch {
        // An unavailable source must not hide its title or other results.
        failed++
      }
    }
  }

  function loadBodies() {
    return loading ??= Promise.all(Array.from({length: Math.min(4, rows.length)}, worker))
      .then(() => { ready = true })
  }

  function find(query, category = '') {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
    const results = []
    for (const {item, title, meta, body} of rows) {
      if (category && item.category !== category) continue
      let score = 0
      for (const term of terms) {
        const points = (title.includes(term) ? 8 : 0) + (meta.includes(term) ? 3 : 0) +
          (body.includes(term) ? 1 : 0)
        if (!points) { score = -1; break }
        score += points
      }
      if (score >= 0) results.push({item, score})
    }
    return results.sort((a,b) => b.score - a.score).map(row => row.item)
  }

  return {items, url, find, loadBodies, get ready() { return ready }, get failed() { return failed }}
}
