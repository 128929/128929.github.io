# 静态博客运行逻辑审计

基线：10722aca1bb504771002ef06af7c4686726bb353。以下为静态审计发现，不代表已复现故障。

| 位置 | 现状 | 建议验证后处理 |
| --- | --- | --- |
| site-src/theme/09-lifecycle.js | refreshFn 每次执行均注册 resize debounce；同时注册到 pjaxComplete | 验证实际启用的 PJAX 路径与 refresh 次数，再提取单一 resize handler |
| site-src/theme/04-scroll-toc.js、site-src/js/01-page-init.js、js/toc-observer.js | 多个入口调用 initTocObserver；后者每次注册 click 和观察器，未提供销毁入口 | 先记录同一 DOM 的初始化次数、点击、hash 和高亮表现，再做幂等注册及 dispose |
| js/utils.js | addEventListenerPjax 通过 pjaxSendOnce 注册移除函数 | 验证实际页面切换是否调用对应生命周期；不要混淆 js/pjax.js 的事件名和 Butterfly 的 globalFn |
| site-src/js/04-particles.js | Canvas ID 防止重复初始化，requestAnimationFrame 循环，粒子两两比较为 O(n²) | 保留当前数量/半径/色彩/交互；先测帧耗时，再考虑空间分桶或可见性暂停 |
| CSS 粒子和侧栏历史覆盖 | 样式后置覆盖顺序有意保留 | 以浏览器截图和 computed style 对比为前提，逐项去重 |

## 回归门槛

- 首页、文章、搜索、分类/标签/归档、项目、音乐/影视、图库、友链、关于、时间线、说说、404。
- 桌面和移动端：导航、搜索、目录点击/高亮/hash、侧栏展开、滚动、图片、主题切换、代码复制。
- 粒子：数量取文章数或回退 50、桌面/移动半径、鼠标/触屏连线、屏幕变化、单 Canvas、点击穿透、减少动态效果偏好。
- 记录基线已有失败，整理后不得新增失败；CDN 与部署来源另行确认。

本阶段只拆分维护源文件及增加测试，没有改变生成资源或删除历史逻辑。
