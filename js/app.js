/* ============================================================================
   ASTRA-TRIO Application Bootstrap
   Wires icons, theme toggle, mobile sidebar, global search, badges, and API probe.
   ============================================================================ */

(function () {
  var CONFIG = window.AstraTrio.CONFIG;
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var api = window.AstraTrio.api;
  var feedback = window.AstraTrio.feedback;
  var router = window.AstraTrio.router;

  function syncThemeIcons() {
    var isDark = store.get().theme === 'dark';
    var iconName = isDark ? 'sun' : 'moon';
    var topIcon = document.getElementById('topbar-theme-icon');
    var sideIcon = document.getElementById('sidebar-theme-icon');
    if (topIcon) topIcon.innerHTML = utils.icon(iconName);
    if (sideIcon) sideIcon.innerHTML = utils.icon(iconName);
  }

  function syncBadgesAndStatus() {
    var s = store.get();
    var unread = store.getUnreadCount();
    var unreadBadge = document.getElementById('nav-unread-count');
    var unreadDot = document.getElementById('topbar-unread-dot');
    var savedBadge = document.getElementById('nav-saved-count');

    if (unreadBadge) {
      unreadBadge.textContent = String(unread);
      unreadBadge.style.display = unread > 0 ? 'inline-flex' : 'none';
    }
    if (unreadDot) unreadDot.hidden = unread === 0;
    if (savedBadge) savedBadge.textContent = String(s.bookmarks.length);

    // Data source status pills
    var isLive = s.trendDataSource === 'live-hn';
    var pill = document.getElementById('topbar-mode-pill');
    var pillLabel = document.getElementById('topbar-mode-label');
    var sideDot = document.getElementById('sidebar-status-dot');
    var sideTitle = document.getElementById('sidebar-status-title');
    var sideDesc = document.getElementById('sidebar-status-desc');

    if (pill && pillLabel) {
      pill.classList.toggle('data-mode-pill--live', isLive || s.backendConnected);
      pill.classList.toggle('data-mode-pill--demo', !(isLive || s.backendConnected));
      pillLabel.textContent = isLive
        ? 'Live HN Trends'
        : s.backendConnected
          ? 'API Connected'
          : 'Demo Data';
    }

    if (sideDot && sideTitle && sideDesc) {
      sideDot.classList.toggle('status-indicator--live', isLive || s.backendConnected);
      sideDot.classList.toggle('status-indicator--demo', !(isLive || s.backendConnected));
      if (isLive) {
        sideTitle.textContent = 'Live Public Trends';
        sideDesc.textContent = 'Trend Tracker is pulling real Hacker News stories. News & Updates stay clearly labeled as demo.';
      } else if (s.aiConfigured) {
        sideTitle.textContent = 'Live AI Connected';
        sideDesc.textContent = 'Express backend connected to ' + (s.aiProvider || 'AI provider') + '. Keys stay protected in backend/.env.';
      } else if (s.backendConnected) {
        sideTitle.textContent = 'Express API Active';
        sideDesc.textContent = 'Connected to /api endpoints. Add AI_PROVIDER_API_KEY in backend/.env for live AI chat.';
      } else {
        sideTitle.textContent = 'Demo Data Mode';
        sideDesc.textContent = 'Showing clearly labeled sample data. Connect Express or toggle live public trends.';
      }
    }
  }

  var mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 900px)') : null;
  var sidebarControlsBound = false;

  function isMobileViewport() {
    return mobileQuery ? mobileQuery.matches : window.innerWidth <= 900;
  }

  function syncSidebarUI() {
    var shell = document.getElementById('app-shell');
    var toggleBtn = document.getElementById('menu-toggle-btn');
    if (!shell) return;

    var s = store.get();
    if (isMobileViewport()) {
      shell.classList.remove('is-sidebar-collapsed');
      var isOpen = shell.classList.contains('is-mobile-sidebar-open');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        toggleBtn.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      }
    } else {
      shell.classList.remove('is-mobile-sidebar-open');
      shell.classList.toggle('is-sidebar-collapsed', Boolean(s.sidebarCollapsed));
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', s.sidebarCollapsed ? 'false' : 'true');
        toggleBtn.setAttribute('aria-label', s.sidebarCollapsed ? 'Open sidebar' : 'Collapse sidebar');
      }
    }
  }

  function closeMobileSidebar() {
    var shell = document.getElementById('app-shell');
    if (shell) shell.classList.remove('is-mobile-sidebar-open');
    syncSidebarUI();
  }

  function closeSidebar() {
    if (isMobileViewport()) {
      closeMobileSidebar();
    } else {
      store.setSidebarCollapsed(true);
      syncSidebarUI();
    }
  }

  function toggleSidebar() {
    var shell = document.getElementById('app-shell');
    if (!shell) return;
    if (isMobileViewport()) {
      shell.classList.toggle('is-mobile-sidebar-open');
      syncSidebarUI();
    } else {
      store.setSidebarCollapsed(!store.get().sidebarCollapsed);
      syncSidebarUI();
    }
  }

  // Expose unified sidebar controller before router initializes
  window.AstraTrio.sidebar = {
    toggle: toggleSidebar,
    close: closeSidebar,
    closeMobile: closeMobileSidebar,
    sync: syncSidebarUI
  };

  function bindSidebarControls() {
    if (sidebarControlsBound) return;
    sidebarControlsBound = true;

    var backdrop = document.getElementById('sidebar-backdrop');
    var toggleBtn = document.getElementById('menu-toggle-btn');
    var closeBtn = document.getElementById('sidebar-close-btn');

    if (toggleBtn) toggleBtn.addEventListener('click', toggleSidebar);
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if (backdrop) backdrop.addEventListener('click', closeMobileSidebar);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isMobileViewport()) {
        closeMobileSidebar();
      }
    });

    if (mobileQuery) {
      if (typeof mobileQuery.addEventListener === 'function') {
        mobileQuery.addEventListener('change', syncSidebarUI);
      } else if (typeof mobileQuery.addListener === 'function') {
        mobileQuery.addListener(syncSidebarUI);
      }
    } else {
      window.addEventListener('resize', utils.debounce(syncSidebarUI, 120));
    }

    syncSidebarUI();
  }

  function bindGlobalSearch() {
    var input = document.getElementById('global-search-input');
    if (!input) return;

    var handleSearch = utils.debounce(function () {
      store.get().searchQuery = input.value;
      var route = store.get().route;
      if (route === 'overview' && input.value.trim().length > 0) {
        window.location.hash = '#/news';
        return;
      }
      router.renderCurrent();
    }, 180);

    input.addEventListener('input', handleSearch);

    // Press "/" to focus global search
    document.addEventListener('keydown', function (e) {
      var tag = (document.activeElement && document.activeElement.tagName) || '';
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault();
        input.focus();
      }
    });
  }

  function bindHeaderActions() {
    document.getElementById('topbar-theme-toggle').addEventListener('click', function () {
      store.toggleTheme();
      ui.toast('Switched to ' + store.get().theme + ' theme.', 'info', 1600);
    });

    document.getElementById('sidebar-theme-toggle').addEventListener('click', function () {
      store.toggleTheme();
      ui.toast('Switched to ' + store.get().theme + ' theme.', 'info', 1600);
    });

    document.getElementById('btn-open-feedback').addEventListener('click', feedback.openFeedbackModal);
    document.getElementById('btn-open-data-info').addEventListener('click', feedback.openDataInfoModal);
    document.getElementById('topbar-mode-pill').addEventListener('click', feedback.openDataInfoModal);

    document.getElementById('btn-quick-updates').addEventListener('click', function () {
      window.location.hash = '#/updates';
    });

    var refreshBtn = document.getElementById('btn-refresh-view');
    refreshBtn.addEventListener('click', function () {
      var container = document.getElementById('view-container');
      refreshBtn.classList.add('is-spinning');
      if (container && store.get().route === 'news') {
        container.innerHTML = ui.renderSkeletonGrid(6);
      }
      setTimeout(function () {
        refreshBtn.classList.remove('is-spinning');
        router.renderCurrent();
        ui.toast('View refreshed.', 'success', 1500);
      }, 360);
    });

    var banner = document.getElementById('demo-banner');
    try {
      if (sessionStorage.getItem(CONFIG.storageKeys.bannerDismissed) === '1' && banner) {
        banner.hidden = true;
      }
    } catch (e) {
      /* ignore */
    }

    var dismissBtn = document.getElementById('btn-dismiss-banner');
    if (dismissBtn && banner) {
      dismissBtn.addEventListener('click', function () {
        banner.hidden = true;
        try {
          sessionStorage.setItem(CONFIG.storageKeys.bannerDismissed, '1');
        } catch (e) {
          /* ignore */
        }
      });
    }

    var tryLiveBtn = document.getElementById('banner-try-live-trends');
    if (tryLiveBtn) {
      tryLiveBtn.addEventListener('click', function () {
        window.AstraTrio.autoLoadLiveTrends = true;
        window.location.hash = '#/trends';
      });
    }
  }

  function init() {
    utils.hydrateIcons(document);
    ui.bindGlobalOverlays();
    bindSidebarControls();
    bindGlobalSearch();
    bindHeaderActions();

    store.subscribe(function (_, reason) {
      if (reason === 'theme') syncThemeIcons();
      syncBadgesAndStatus();
    });

    syncThemeIcons();
    syncBadgesAndStatus();
    router.init();

    // Non-blocking check for optional Express backend when served over HTTP
    api.probeBackend().then(function (connected) {
      if (connected) {
        Promise.all([api.getNews(), api.getUpdates()]).then(function () {
          syncBadgesAndStatus();
          router.renderCurrent();
        });
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
