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

## GitHub Pages 自动发布

[线上网站](https://128929.github.io/) · [构建和部署记录](https://github.com/128929/128929.github.io/actions/workflows/pages.yml)

仓库的 Settings → Pages → Build and deployment → Source 使用 **GitHub Actions**。[工作流](.github/workflows/pages.yml) 使用 Node.js 24，无需安装 Vue 工程的依赖。

- 推送到任意分支或向 `main` 提交拉取请求会检查静态资源、运行回归测试并打包。预览分支只运行检查。
- 推送或合并到 `main` 后，检查通过才会把本次生成的文件包发布到 GitHub Pages。发布后会比对线上首页与搜索模块的 SHA-256。检查失败请先看 Actions 中失败的步骤。若发布后的比对失败，部署可能已生效。
- 需要重新发布时，在 Actions → Test and publish website → Run workflow 中选择 `main`。回滚时在 `main` 上用 `git revert` 撤销对应的提交并推送，保留历史。

提交前运行 `npm run check:static`、`npm run test:static`。使用 `node scripts/prepare-pages.mjs public` 可将站点打包到尚不存在的目录。打包器检查 Git 已跟踪的站点文件，包括刚用 `git add` 加入的资源。发布目录不包含测试、开发脚本、本地快捷方式或未列入公开目录的文章源文件。仓库本身是公开的，私人资料不应提交到 Git。

新增栏目或静态资源类型时同步检查 [打包清单](scripts/prepare-pages.mjs)。更新公开内容时维护 `content/catalog.json`，再运行 `node scripts/build-sections.mjs --write` 并提交生成的页面。由外部文本文件渲染的文章可用 `bodyUrl` 指向本站公开正文。历史修改说明见 IMPLEMENTATION_MAPPING.md 与 MODIFICATION_LOG.md。

## 自定义 JS / CSS 模块化维护

`site-src/js/` 与 `site-src/css/` 是自定义资源的维护源文件，按编号及 `site-src/bundles.json` 的顺序原样拼接。生成产物仍然是 `js/custom.js` 和 `css/custom.css`，所有网页继续加载原路径。不要同时手工维护源文件和生成产物。

- 粒子背景逻辑：`site-src/js/04-particles.js`；相关早期背景样式：`site-src/css/03-particles-background.css`。后置视觉覆盖仍按原级联顺序保留（也可能影响粒子背景）。
- 其他 JS：页面初始化、运行时间、文章侧栏、导航；CSS：基础样式、文章布局、主题覆盖、Banner/Footer、最终视觉覆盖。
- 修改模块后，执行 `npm run build:static` 生成兼容原站点的资源；提交时同时包含源文件和生成产物。
- 执行 `node scripts/build-static-assets.mjs --check` 验证 JS 语法及生成产物是否逐字节一致；执行 `npm run check:static` 额外检查静态 HTML 的根路径 CSS/JS 引用。
- 不要单独在页面加载这些模块：它们是顺序拼接片段，而非独立 ES 模块。暂不去重、不调整 CSS 优先级或事件顺序。此设计无需安装 npm 依赖即可拼接（需要 Node.js）。

本次拆分以旧生成文件为基准，保留完整字符序列、行尾及历史覆盖。

## 主题核心与回归保护

`site-src/theme/` 是 `js/main.js` 的维护源文件，包含九个按原有顺序拼接的片段。它们共享同一个 DOMContentLoaded 回调作用域，不是独立 ES 模块；不要单独执行或调整拼接顺序。原页面引用不变。

- `04-scroll-toc.js`：滚动与目录；`09-lifecycle.js`：首次初始化、PJAX refresh 和解密事件。
- `05-theme-rightside.js`：主题切换及右侧工具；`03-media-gallery.js`：图库、灯箱。
- 运行 `npm run test:static` 可在 Node 环境中检查生成资源一致性、粒子渲染数量、移动端半径、鼠标连线、触屏、缩放、防重复创建及 reduced-motion。该测试使用模拟 DOM 和 Canvas，不代表真实浏览器视觉验证。
- 真实浏览器回归可在根目录运行 `python -m http.server 4173` 后，另开终端运行 `npm run test:e2e`（需先安装依赖与 Cypress）。

事件绑定风险与后续处理方案见 [维护审计](docs/runtime-audit.md)。粒子代码必须保留，不得以性能优化为由默认移除。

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
