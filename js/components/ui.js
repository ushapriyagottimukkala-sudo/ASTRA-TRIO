/* ============================================================================
   ASTRA-TRIO Reusable UI Components (Toast, Modal, Drawer, States)
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  var utils = window.AstraTrio.utils;

  var toastRoot = null;
  function getToastRoot() {
    if (!toastRoot) toastRoot = document.getElementById('toast-container');
    return toastRoot;
  }

  function toast(message, type, duration) {
    var root = getToastRoot();
    if (!root) return;
    var kind = type || 'info';
    var iconMap = {
      success: 'check',
      error: 'alert',
      warning: 'alert',
      info: 'info'
    };

    var el = document.createElement('div');
    el.className = 'toast toast--' + kind;
    el.innerHTML =
      '<span class="toast-icon">' +
      utils.icon(iconMap[kind] || 'info') +
      '</span><span>' +
      utils.escapeHtml(message) +
      '</span>';

    root.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-leaving');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
      }, 200);
    }, duration || 3000);
  }

  function openModal(options) {
    var overlay = document.getElementById('modal-overlay');
    var titleEl = document.getElementById('modal-title');
    var subEl = document.getElementById('modal-subtitle');
    var bodyEl = document.getElementById('modal-body');
    if (!overlay || !bodyEl) return;

    titleEl.textContent = options.title || 'Dialog';
    if (options.subtitle) {
      subEl.textContent = options.subtitle;
      subEl.hidden = false;
    } else {
      subEl.hidden = true;
    }

    bodyEl.innerHTML = options.html || '';
    utils.hydrateIcons(bodyEl);
    overlay.hidden = false;

    if (typeof options.onMount === 'function') {
      options.onMount(bodyEl, closeModal);
    }
  }

  function closeModal() {
    var overlay = document.getElementById('modal-overlay');
    if (overlay) overlay.hidden = true;
  }

  function openDrawer(options) {
    var overlay = document.getElementById('drawer-overlay');
    var kickerEl = document.getElementById('drawer-kicker');
    var titleEl = document.getElementById('drawer-title');
    var bodyEl = document.getElementById('drawer-body');
    if (!overlay || !bodyEl) return;

    kickerEl.textContent = options.kicker || 'Details';
    titleEl.textContent = options.title || 'Details';
    bodyEl.innerHTML = options.html || '';
    utils.hydrateIcons(bodyEl);
    overlay.hidden = false;

    if (typeof options.onMount === 'function') {
      options.onMount(bodyEl, closeDrawer);
    }
  }

  function closeDrawer() {
    var overlay = document.getElementById('drawer-overlay');
    if (overlay) overlay.hidden = true;
  }

  function renderSkeletonGrid(count) {
    var cards = '';
    for (var i = 0; i < (count || 6); i++) {
      cards +=
        '<div class="skeleton-card" aria-hidden="true">' +
        '<div class="skeleton skeleton-pill"></div>' +
        '<div class="skeleton skeleton-line skeleton-line--title"></div>' +
        '<div class="skeleton skeleton-line"></div>' +
        '<div class="skeleton skeleton-line"></div>' +
        '<div class="skeleton skeleton-line skeleton-line--short"></div>' +
        '</div>';
    }
    return '<div class="skeleton-grid" role="status" aria-label="Loading content">' + cards + '</div>';
  }

  function renderEmptyState(options) {
    var actionBtn = options.actionLabel
      ? '<button type="button" class="btn btn-secondary btn-sm" id="' +
        utils.escapeHtml(options.actionId || 'empty-action-btn') +
        '">' +
        utils.escapeHtml(options.actionLabel) +
        '</button>'
      : '';
    return (
      '<div class="state-panel">' +
      '<div class="state-icon">' +
      utils.icon(options.icon || 'search') +
      '</div>' +
      '<h3 class="state-title">' +
      utils.escapeHtml(options.title || 'Nothing found') +
      '</h3>' +
      '<p class="state-desc">' +
      utils.escapeHtml(options.description || 'Try adjusting your filters or search query.') +
      '</p>' +
      actionBtn +
      '</div>'
    );
  }

  function renderErrorState(options) {
    var retryBtn = options.retryLabel
      ? '<button type="button" class="btn btn-primary btn-sm" id="' +
        utils.escapeHtml(options.retryId || 'error-retry-btn') +
        '">' +
        utils.icon('refresh') +
        '<span>' +
        utils.escapeHtml(options.retryLabel) +
        '</span></button>'
      : '';
    var fallbackBtn = options.fallbackLabel
      ? '<button type="button" class="btn btn-secondary btn-sm" id="' +
        utils.escapeHtml(options.fallbackId || 'error-fallback-btn') +
        '">' +
        utils.escapeHtml(options.fallbackLabel) +
        '</button>'
      : '';
    return (
      '<div class="state-panel state-panel--error" role="alert">' +
      '<div class="state-icon">' +
      utils.icon('alert') +
      '</div>' +
      '<h3 class="state-title">' +
      utils.escapeHtml(options.title || 'Something went wrong') +
      '</h3>' +
      '<p class="state-desc">' +
      utils.escapeHtml(options.description || 'Please retry or switch back to Demo Data mode.') +
      '</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;">' +
      retryBtn +
      fallbackBtn +
      '</div></div>'
    );
  }

  function bindGlobalOverlays() {
    var modalOverlay = document.getElementById('modal-overlay');
    var modalClose = document.getElementById('modal-close-btn');
    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalOverlay) {
      modalOverlay.addEventListener('click', function (e) {
        if (e.target === modalOverlay) closeModal();
      });
    }

    var drawerOverlay = document.getElementById('drawer-overlay');
    var drawerClose = document.getElementById('drawer-close-btn');
    if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
    if (drawerOverlay) {
      drawerOverlay.addEventListener('click', function (e) {
        if (e.target === drawerOverlay) closeDrawer();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal();
        closeDrawer();
      }
    });
  }

  window.AstraTrio.ui = {
    toast: toast,
    openModal: openModal,
    closeModal: closeModal,
    openDrawer: openDrawer,
    closeDrawer: closeDrawer,
    renderSkeletonGrid: renderSkeletonGrid,
    renderEmptyState: renderEmptyState,
    renderErrorState: renderErrorState,
    bindGlobalOverlays: bindGlobalOverlays
  };
})();
