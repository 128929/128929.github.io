# Tutu's Blog — 仓库维护指南

本仓库同时保存可直接访问的静态博客和独立的 Vue 文章页工程。首页与抽查文章页直接引用静态资源；不要假定 `npm run build` 会生成整个现有站点。

## 现有结构与修改入口

| 路径 | 职责 |
| --- | --- |
| `index.html`、`posts/`、`about/`、`archives/`、`categories/`、`tags/` | 静态页面与内容 |
| `gallery/`、`music/`、`movies/`、`project/`、`timeline/`、`search/`、`link/`、`shuoshuo/` | 独立栏目 |
| `css/index.css`、`js/main.js`、`js/utils.js` | 主题样式及运行逻辑 |
| `css/custom.css`、`js/custom.js`、`custom/` | 自定义样式和交互 |
| `js/toc-observer.js`、`js/aside-expand.js`、`js/pjax.js` | 目录、侧栏与页面切换 |
| `src/` | Vue 文章页组件、组合式函数和 Markdown 渲染 |
| `tests/`、`cypress/` | 测试代码 |
| `search.xml`、`atom.xml`、`sitemap.xml`、`manifest.json` | 搜索、订阅、站点地图及应用元数据 |

## 静态博客预览与安全维护

在仓库根目录执行 `python -m http.server 8000`，访问 http://localhost:8000/ 。静态资源使用根路径时，应从仓库根目录启动服务。

修改前保留基线 commit；使用独立分支，逐模块修改。不得仅凭相似选择器或函数名删除 CSS 覆盖、DOM 初始化或 PJAX 事件。先核对首页、文章、目录跟随、移动端、主题切换、背景、搜索、音乐、图库及导航，确认无新增异常后再合并。

`node scripts/check-static-site.mjs`：检查 Git 跟踪的 HTML 内直接声明的本地根路径 CSS/JS 文件是否存在。该检查不需要 npm 依赖，但不能替代浏览器测试。历史缺失项可能导致非零退出；应先记录基线，不应为了通过检查删除页面引用。动态加载、CDN、运行时行为不在覆盖范围内。

部署以 GitHub Pages 实际设置为准；本次未确认 Pages 发布来源，不要直接用 dist/ 覆盖仓库根目录。历史修改说明见 IMPLEMENTATION_MAPPING.md 与 MODIFICATION_LOG.md。

## 原有 Vue 文章页工程说明（保留）

### 文章详情页前端工程

#### 快速开始
- 安装依赖：`npm i`
- 启动开发：`npm run dev`
- 构建生产包：`npm run build`
- 本地预览：`npm run preview`

#### 目录
- `src/views/Article.vue`
- `src/assets/css/article.css`
- `src/components/ArticleMeta.vue`、`ArticleToc.vue`、`CommentSection.vue`
- `src/plugins/markdown.js`
- `src/composables/useTheme.js`、`useFontSize.js`、`useI18n.js`
- `tests/unit/*.spec.ts`、`cypress/e2e/article.cy.ts`

#### 特性
- 代码高亮、MathJax、Mermaid 按需加载
- 阅读进度条与 TOC 跟随
- 暗黑模式、字体大小、语言切换
- PWA 离线缓存、RSS 拉取

#### 质量
- Lint：`npm run lint`
- 单元测试：`npm run test`
- E2E：`npm run test:e2e`
- Lighthouse：`npm run lhci`

#### 部署到 GitHub Pages
- 使用 GitHub Actions 构建并发布到 `gh-pages`
- 回滚：保留上一版本构建产物，切换 Pages 指向或回退 commit
