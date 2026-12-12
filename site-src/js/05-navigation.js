/* ==== 从这里开始：强制导航“搜索”跳转 /search/（避免 404） ==== */
document.addEventListener('DOMContentLoaded', function () {
  var navLinks = Array.from(document.querySelectorAll('#nav a, #menus a, nav a'));
  var searchLink = navLinks.find(function (a) {
    return (a.textContent || '').trim() === '搜索';
  });
  if (searchLink) {
    searchLink.setAttribute('href', '/search/');
    searchLink.removeAttribute('onclick');
  }
});
/* ==== 到这里结束：强制导航“搜索”跳转 /search/ ==== */
// 全站加载右侧栏强制展开脚本（DOM 就绪 + PJAX 完成时兜底）
try { if (window.btf && typeof btf.getScript === 'function') btf.getScript('/js/aside-expand.js'); } catch (e) {}
