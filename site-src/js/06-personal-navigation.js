
/* Tutu Space: progressive navigation enhancement. Original links remain available without JS. */
;(function () {
  function regroup(root) {
    if (!root || root.dataset.tutuNavigation === 'v1') return;
    var items = Array.from(root.children);
    function find(path) {
      return items.find(function (item) {
        var link = item.querySelector(':scope > a[href]');
        return link && link.getAttribute('href').replace(/\/$/, '') === path.replace(/\/$/, '');
      });
    }
    var archive = find('/archives/');
    var tags = find('/tags/');
    var categories = find('/categories/');
    var life = items.find(function (item) {
      return item.querySelector(':scope > .menus_item_child a[href="/music/"]');
    });
    if (!archive || !tags || !categories || !life) return;
    var lifeLabel = life.querySelector(':scope > .site-page.group > span');
    var lifeList = life.querySelector(':scope > .menus_item_child');
    if (!lifeLabel || !lifeList) return;

    var blog = life.cloneNode(false);
    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'site-page group tutu-blog-trigger';
    trigger.textContent = '博客 ▾';
    trigger.setAttribute('aria-expanded', 'false');
    var children = document.createElement('ul');
    children.className = 'menus_item_child tutu-blog-links';
    children.hidden = true;
    function setOpen(open) {
      trigger.setAttribute('aria-expanded', String(open));
      children.hidden = !open;
    }
    [archive, categories, tags].forEach(function (item) {
      var li = document.createElement('li');
      var link = item.querySelector(':scope > a');
      if (item === archive) link.querySelector('span').textContent = '文章归档';
      link.classList.add('child');
      li.appendChild(link);
      children.appendChild(li);
    });
    blog.appendChild(trigger);
    blog.appendChild(children);
    blog.classList.add('tutu-blog-menu');
    root.insertBefore(blog, archive);
    [archive, categories, tags].forEach(function (item) { item.remove(); });
    lifeLabel.textContent = '生活';
    var friends = find('/link/');
    if (friends) {
      var friendItem = document.createElement('li');
      var friendLink = friends.querySelector(':scope > a');
      friendLink.classList.add('child');
      friendItem.appendChild(friendLink);
      lifeList.appendChild(friendItem);
      friends.remove();
    }
    // Stop the original mobile group handler for this independent disclosure only.
    trigger.addEventListener('click', function (event) {
      event.stopPropagation();
      setOpen(trigger.getAttribute('aria-expanded') !== 'true');
    });
    blog.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { setOpen(false); trigger.focus(); }
    });
    blog.addEventListener('focusout', function (event) {
      if (!blog.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('click', function (event) {
      if (!blog.contains(event.target)) setOpen(false);
    });
    root.dataset.tutuNavigation = 'v1';
  }
  function init() {
    regroup(document.querySelector('#nav #menus .menus_items'));
    regroup(document.querySelector('#sidebar-menus .menus_items'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  document.addEventListener('pjax:complete', init);
})()
