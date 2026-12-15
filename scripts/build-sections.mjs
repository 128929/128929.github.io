// Generate lightweight public sections. Run from the repository root.
import { readFileSync, writeFileSync } from 'node:fs'
const catalog = JSON.parse(readFileSync('content/catalog.json','utf8'))
const esc = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function page(route,title,content){
  const file = `${route}/index.html`
  const html = `<!doctype html>
<html lang="zh-CN"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | Tutu's Blog</title>
<link rel="canonical" href="https://128929.github.io/${route}/">
<link rel="icon" href="/img/favicon.ico">
<link rel="stylesheet" href="/custom/css/content-hub.css">
<link rel="stylesheet" href="/custom/css/autumn.css?v=13">
<link rel="stylesheet" href="/custom/css/forest.css?v=15">
<link rel="stylesheet" href="/custom/css/sections.css">
<script>const GLOBAL_CONFIG={translate:{defaultEncoding:2,translateDelay:0,msgToTraditionalChinese:'繁',msgToSimplifiedChinese:'简'}};</script>
<script defer src="/js/tw_cn.js?v=15"></script>
<script defer src="/custom/js/section-particles.js"></script>
<script defer src="/custom/js/shell.js?v=15"></script>
<script defer src="/custom/js/widgets.js?v=15"></script>
</head><body class="hub-page">
<header id="page-header" class="not-home-page"><div id="page-site-info"><h1>${title}</h1></div></header>
<noscript><a href="/">首页</a> · <a href="/archives/">文章与笔记</a></noscript>
<main id="content-inner"><div id="page">
${content}
</div></main>
<button hidden id="translateLink" onclick="translateFn.translatePage()">繁</button>
<footer class="section-footer"><a href="/">Tutu's Blog</a> · <a href="/atom.xml">RSS</a></footer>
</body></html>
`
  if(process.argv.includes('--write')) writeFileSync(file,html)
  else if(readFileSync(file,'utf8').replaceAll('\r\n','\n')!==html)throw Error(`Out of sync: ${file}`)
}
const categories = [...new Set(catalog.map(x=>x.category))]
const card = x => {
  const href = x.kind==='note'?'/notes/?file='+encodeURIComponent(x.url.split('/').pop()):x.url
  return `<article class="hub-card"><div class="hub-meta">${esc(x.category)} · ${x.kind==='note'?'学习笔记':'技术文章'}</div><h3><a href="${esc(href)}">${esc(x.title)}</a></h3><p>${esc(x.summary)}</p></article>`
}
page('archives','文章与笔记',`<section class="content-hub" aria-label="内容目录">
<div class="hub-actions"><a href="/search/">全文搜索 →</a><a href="/categories/">技术分类</a><a href="/tags/">标签索引</a></div>
<!-- catalog:start -->
${categories.map(category=>`<section class="hub-section"><h2>${esc(category)}</h2><div class="hub-grid">
${catalog.filter(x=>x.category===category).map(card).join('\n')}
</div></section>`).join('\n')}
<!-- catalog:end -->
</section>`)
page('tags','标签索引',`<div class="topics live-tags" aria-label="按主题搜索"></div>
<div class="tag-list">${categories.map(c=>`<a href="/search/?q=${encodeURIComponent(c)}">${esc(c)} <small>${catalog.filter(x=>x.category===c).length}</small></a>`).join('\n')}</div>
<div class="hub-actions"><a href="/archives/">浏览全部文章与笔记 →</a></div>`)
page('about','关于我',`<section class="tutu-bio"><img src="/img/butterfly-icon.png" alt="tutu" width="108" height="108">
<div><h2>你好，我是 tutu。</h2><p>我喜欢研究机器人是如何运动的，也喜欢把日常用得到的工具搭在自己的 NAS 上。</p>
<p>这里有从 MCU 到机器人控制的学习笔记，也有我折腾 Linux、配置开发环境时留下的记录。</p>
<div class="hub-actions"><a href="/archives/">读我的笔记 →</a><a href="/project/">看看项目 →</a><a href="https://github.com/128929">GitHub ↗</a><a href="/music/">音乐分享 →</a></div></div></section>`)
page('gallery','相册',`<a class="landscape" href="/gallery/scenery/"><img src="/img/autumn-forest.png" alt="秋日森林"><span>风景　·　秋林 →</span></a>
<h2>其他相册</h2><p>人物、动物和建筑相册暂无公开照片。</p>`)
page('gallery/scenery','风景相册',`<div class="hub-actions"><a href="/gallery/">← 相册</a></div>
<a class="landscape full-image" href="/img/autumn-forest.png"><img src="/img/autumn-forest.png" alt="秋日森林"><span>秋林　·　查看原图 ↗</span></a>`)
page('music','音乐空间',`<div class="record"><img src="/img/butterfly-icon.png" alt="" width="190" height="190">
<div><small>我的音乐收藏</small><h2>Butterfly</h2><p>Smile.dk</p><audio controls preload="none" aria-label="播放 Butterfly" src="/audio/butterfly.mp3"></audio></div></div>
<h2>单曲推荐</h2><p>夜的钢琴曲　·　石进</p><p>起风了　·　买辣椒也用券</p>`)
page('link','友情链接',`<div class="hub-grid"><article class="hub-card"><h3><a href="https://butterfly.js.org/">Butterfly ↗</a></h3><p>博客主题文档</p></article>
<article class="hub-card"><h3><a href="https://hexo.io/">Hexo ↗</a></h3><p>静态博客框架</p></article></div>`)
page('timeline','成长时间轴',`<ol class="milestones">
<li><time>2026-02-24</time><h2>时间轴上线</h2><p>开始记录博客一路走来的变化。</p></li>
<li><time>2025-08-24</time><h2>更新 Butterfly 主题</h2><p>升级至 Butterfly 5.4.3，增加标签外挂与功能演示。</p></li>
<li><time>2025-08-23</time><h2>第一篇文章</h2><p>发布 Hello World，博客正式初始化。</p></li>
<li><time>2024-12-31</time><h2>项目启动</h2><p>建立 GitHub 仓库，开始搭建博客。</p></li>
</ol>`)
