/* ============================================================================
   ASTRA-TRIO Hash Router
   Handles view navigation, sidebar active state, topbar metadata, and cleanup.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};

  var CONFIG = window.AstraTrio.CONFIG;
  var store = window.AstraTrio.store;
  var views = window.AstraTrio.views;

  var activeRoute = null;

  function parseHash() {
    var raw = (window.location.hash || '#/overview').replace(/^#\/?/, '').split('?')[0];
    return CONFIG.routes[raw] ? raw : 'overview';
  }

  function closeMobileSidebar() {
    if (window.AstraTrio.sidebar && typeof window.AstraTrio.sidebar.closeMobile === 'function') {
      window.AstraTrio.sidebar.closeMobile();
      return;
    }
    var shell = document.getElementById('app-shell');
    if (shell) shell.classList.remove('is-mobile-sidebar-open');
  }

  function navigate(route) {
    var target = CONFIG.routes[route] ? route : 'overview';
    if (activeRoute && views[activeRoute] && typeof views[activeRoute].cleanup === 'function') {
      views[activeRoute].cleanup();
    }

    activeRoute = target;
    store.get().route = target;

    var meta = CONFIG.routes[target];
    var titleEl = document.getElementById('topbar-title');
    var subEl = document.getElementById('topbar-subtitle');
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.subtitle;
    document.title = meta.title + ' — ASTRA-TRIO';

    document.querySelectorAll('.nav-item[data-nav]').forEach(function (link) {
      var isCurrent = link.getAttribute('data-nav') === target;
      link.classList.toggle('is-active', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });

    closeMobileSidebar();

    var container = document.getElementById('view-container');
    if (container && views[target] && typeof views[target].render === 'function') {
      views[target].render(container);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderCurrent() {
    var route = activeRoute || parseHash();
    var container = document.getElementById('view-container');
    if (container && views[route] && typeof views[route].render === 'function') {
      views[route].render(container);
    }
  }

  function init() {
    window.addEventListener('hashchange', function () {
      navigate(parseHash());
    });
    navigate(parseHash());
  }

  window.AstraTrio.router = {
    init: init,
    navigate: navigate,
    renderCurrent: renderCurrent,
    closeMobileSidebar: closeMobileSidebar
  };
})();
