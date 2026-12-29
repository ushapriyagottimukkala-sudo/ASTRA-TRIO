/* ============================================================================
   ASTRA-TRIO View: Instant AI Updates
   Chronological feed with priority badges, source links, timestamps,
   unread tracking, copy digest, and clearly labeled Demo Auto-Pulse toggle.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var DEMO = window.AstraTrio.DEMO_DATA;
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;

  var pulseTimer = null;
  var pulseIdx = 0;

  function stopDemoPulse() {
    if (pulseTimer) {
      clearInterval(pulseTimer);
      pulseTimer = null;
    }
    store.get().demoPulseEnabled = false;
  }

  function startDemoPulse(container) {
    stopDemoPulse();
    store.get().demoPulseEnabled = true;
    pulseTimer = setInterval(function () {
      var s = store.get();
      var pool = DEMO.simulatedUpdatesPool;
      var tpl = pool[pulseIdx % pool.length];
      pulseIdx += 1;

      var simulatedItem = {
        id: utils.uid('sim-upd'),
        type: tpl.type,
        category: tpl.category,
        title: tpl.title,
        summary: tpl.summary,
        sourceName: tpl.sourceName,
        sourceUrl: tpl.sourceUrl,
        timestamp: new Date().toISOString(),
        isDemo: true
      };
      s.updates.unshift(simulatedItem);
      store.emit('updates');
      ui.toast('Simulated update received (Demo Auto-Pulse).', 'info', 2400);
      if (store.get().route === 'updates') {
        render(container);
      }
    }, 12000);
  }

  function render(container) {
    var s = store.get();
    var q = (s.searchQuery || '').trim().toLowerCase();
    var unreadCount = store.getUnreadCount();

    var list = s.updates.filter(function (u) {
      if (s.updatesType !== 'all' && u.type !== s.updatesType) return false;
      if (q) {
        var hay = (u.title + ' ' + u.summary + ' ' + u.category + ' ' + u.sourceName).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    var typeBadge = function (type) {
      if (type === 'breaking') return 'badge--danger';
      if (type === 'policy') return 'badge--demo';
      if (type === 'research') return 'badge--accent';
      return 'badge--info';
    };

    var typeIcon = function (type) {
      if (type === 'breaking') return 'zap';
      if (type === 'policy') return 'info';
      if (type === 'research') return 'sparkles';
      return 'bell';
    };

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header">' +
      '<div><h2 class="section-title">Instant AI Updates</h2>' +
      '<p class="section-desc">Chronological stream with timestamps and source links. <strong>' +
      unreadCount +
      '</strong> unread update' +
      (unreadCount === 1 ? '' : 's') +
      '.</p></div>' +
      '<div class="section-actions">' +
      '<label class="toggle" title="Optional demo simulator that appends a labeled sample update every 12 seconds">' +
      '<input type="checkbox" id="toggle-demo-pulse" ' +
      (s.demoPulseEnabled ? 'checked' : '') +
      ' />' +
      '<span class="toggle-track"></span>' +
      '<span>Demo Auto-Pulse</span></label>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="btn-copy-digest">' +
      utils.icon('copy') +
      '<span>Copy digest</span></button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="btn-mark-all-read" ' +
      (unreadCount === 0 ? 'disabled' : '') +
      '>' +
      utils.icon('check') +
      '<span>Mark all read</span></button></div></div>' +
      '<div class="filter-bar">' +
      '<div class="pill-group">' +
      [
        { key: 'all', label: 'All updates' },
        { key: 'breaking', label: 'Breaking' },
        { key: 'research', label: 'Research' },
        { key: 'update', label: 'Updates' },
        { key: 'policy', label: 'Policy' }
      ]
        .map(function (f) {
          return (
            '<button type="button" class="pill ' +
            (s.updatesType === f.key ? 'is-active' : '') +
            '" data-upd-type="' +
            f.key +
            '">' +
            f.label +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<span class="badge badge--demo">Sample Update Stream</span></div>' +
      (list.length === 0
        ? ui.renderEmptyState({
            icon: 'bell',
            title: 'No updates match this filter',
            description: 'Switch back to All updates or clear your search query.',
            actionLabel: 'Show all updates',
            actionId: 'upd-reset-filter'
          })
        : '<div class="timeline">' +
          list
            .map(function (u) {
              var isUnread = s.readUpdates.indexOf(u.id) === -1;
              return (
                '<article class="update-item ' +
                (isUnread ? 'is-unread' : '') +
                '">' +
                '<div class="update-marker update-marker--' +
                utils.escapeHtml(u.type) +
                '">' +
                utils.icon(typeIcon(u.type)) +
                '</div>' +
                '<div class="update-content">' +
                '<div class="meta-row">' +
                '<span class="badge ' +
                typeBadge(u.type) +
                '">' +
                utils.escapeHtml(u.type.toUpperCase()) +
                '</span>' +
                '<span class="badge badge--neutral">' +
                utils.escapeHtml(u.category) +
                '</span>' +
                (isUnread ? '<span class="badge badge--accent">New</span>' : '') +
                '<span class="meta-sep">·</span>' +
                '<time datetime="' +
                utils.escapeHtml(u.timestamp) +
                '" title="' +
                utils.escapeHtml(utils.formatTimestamp(u.timestamp)) +
                '">' +
                utils.relativeTime(u.timestamp) +
                ' (' +
                utils.formatTimestamp(u.timestamp) +
                ')</time></div>' +
                '<h3 class="update-title">' +
                utils.escapeHtml(u.title) +
                '</h3>' +
                '<p class="update-summary">' +
                utils.escapeHtml(u.summary) +
                '</p>' +
                '<div class="meta-row">' +
                '<a class="source-link" href="' +
                utils.safeUrl(u.sourceUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                utils.escapeHtml(u.sourceName) +
                utils.icon('external') +
                '</a></div></div>' +
                '<div class="update-actions">' +
                (isUnread
                  ? '<button type="button" class="btn btn-secondary btn-xs" data-mark-read="' +
                    utils.escapeHtml(u.id) +
                    '">' +
                    utils.icon('check') +
                    '<span>Mark read</span></button>'
                  : '<span class="text-xs text-muted">Read</span>') +
                '</div></article>'
              );
            })
            .join('') +
          '</div>') +
      '</div>';

    container.querySelectorAll('[data-upd-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.updatesType = btn.getAttribute('data-upd-type');
        render(container);
      });
    });

    var markAllBtn = container.querySelector('#btn-mark-all-read');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', function () {
        store.markAllUpdatesRead();
        ui.toast('All updates marked as read.', 'success', 2000);
        render(container);
      });
    }

    container.querySelectorAll('[data-mark-read]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.markUpdateRead(btn.getAttribute('data-mark-read'));
        render(container);
      });
    });

    container.querySelector('#btn-copy-digest').addEventListener('click', function () {
      var digest =
        'ASTRA-TRIO Instant Updates Digest (Demo Data)\n\n' +
        list
          .map(function (u) {
            return '- [' + u.type.toUpperCase() + '] ' + u.title + ' (' + u.sourceName + ' — ' + utils.formatTimestamp(u.timestamp) + ')\n  ' + u.sourceUrl;
          })
          .join('\n');
      utils
        .copyText(digest)
        .then(function () {
          ui.toast('Digest copied to clipboard.', 'success', 2000);
        })
        .catch(function () {
          ui.toast('Could not copy digest.', 'warning');
        });
    });

    container.querySelector('#toggle-demo-pulse').addEventListener('change', function (e) {
      if (e.target.checked) {
        startDemoPulse(container);
        ui.toast('Demo Auto-Pulse started (adds a sample update every 12s).', 'info', 2800);
      } else {
        stopDemoPulse();
        ui.toast('Demo Auto-Pulse paused.', 'info', 1800);
      }
    });

    var resetBtn = container.querySelector('#upd-reset-filter');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        s.updatesType = 'all';
        s.searchQuery = '';
        var input = document.getElementById('global-search-input');
        if (input) input.value = '';
        render(container);
      });
    }
  }

  window.AstraTrio.views.updates = { render: render };
})();
