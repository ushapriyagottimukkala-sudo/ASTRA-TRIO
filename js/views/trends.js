/* ============================================================================
   ASTRA-TRIO View: AI Trend Tracker
   Supports Curated Demo Data AND opt-in Live Public Hacker News Algolia data.
   Includes timeframe controls, SVG sparklines, momentum bars, category donut,
   loading/error states, and slide-over topic detail drawer.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var charts = window.AstraTrio.charts;
  var api = window.AstraTrio.api;

  function openTrendDrawer(trend) {
    var html =
      '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
      '<span class="badge badge--accent">' +
      utils.escapeHtml(trend.category) +
      '</span>' +
      '<span class="badge ' +
      (trend.isLive ? 'badge--live' : 'badge--demo') +
      '">' +
      (trend.isLive ? 'Live Public HN Data' : 'Demo Sample') +
      '</span></div>' +
      '<div class="card" style="padding:16px;">' +
      '<div class="meta-row" style="justify-content:space-between;margin-bottom:8px;">' +
      '<span class="font-semibold">Momentum Score</span>' +
      '<strong class="text-accent">' +
      trend.momentum +
      ' / 100 (' +
      utils.escapeHtml(trend.changePct) +
      ')</strong></div>' +
      charts.renderSparkline(trend.spark, 'drawer-' + trend.id) +
      '<div class="meta-row" style="margin-top:8px;"><span>Mentions: <strong>' +
      trend.mentions +
      '</strong></span><span class="meta-sep">·</span><span>Signal: <strong>' +
      utils.escapeHtml(trend.sentiment) +
      '</strong></span></div></div>' +
      '<div class="field">' +
      '<span class="field-label">Overview</span>' +
      '<p class="text-sm text-secondary">' +
      utils.escapeHtml(trend.summary) +
      '</p></div>' +
      '<div class="field">' +
      '<span class="field-label">Related Tags</span>' +
      '<div class="pill-group">' +
      (trend.relatedTags || [])
        .map(function (tag) {
          return '<span class="badge badge--neutral">' + utils.escapeHtml(tag) + '</span>';
        })
        .join('') +
      '</div></div>' +
      '<div class="divider"></div>' +
      '<a class="btn btn-primary btn-sm" href="' +
      utils.safeUrl(trend.sourceUrl) +
      '" target="_blank" rel="noopener noreferrer">' +
      '<span>Open ' +
      utils.escapeHtml(trend.sourceName) +
      '</span>' +
      utils.icon('external') +
      '</a>';

    ui.openDrawer({
      kicker: trend.isLive ? 'Live Public Trend' : 'Sample Trend',
      title: trend.topic,
      html: html
    });
  }

  function loadLiveTrends(container) {
    var s = store.get();
    s.trendDataSource = 'live-hn';
    s.trendError = null;
    store.emit('dataSource');

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header"><div><h2 class="section-title">AI Trend Tracker</h2>' +
      '<p class="section-desc">Fetching real public stories from Hacker News Algolia API...</p></div></div>' +
      ui.renderSkeletonGrid(6) +
      '</div>';

    api
      .fetchLiveHackerNewsTrends(s.trendTimeframe)
      .then(function (payload) {
        s.liveTrendsCache = payload;
        s.trendError = null;
        if (store.get().route === 'trends') {
          render(container);
          ui.toast('Loaded live public Hacker News AI stories.', 'success', 2600);
        }
      })
      .catch(function (err) {
        s.trendError = err.message || 'Could not reach public Hacker News API.';
        if (store.get().route === 'trends') {
          render(container);
          ui.toast('Live trend fetch failed — retry or return to Demo Data.', 'warning', 3200);
        }
      });
  }

  function render(container) {
    var s = store.get();
    var isLive = s.trendDataSource === 'live-hn';
    var q = (s.searchQuery || '').trim().toLowerCase();

    var topics = [];
    var liveStories = [];

    if (isLive && s.liveTrendsCache) {
      topics = s.liveTrendsCache.topics.slice();
      liveStories = s.liveTrendsCache.stories.slice();
    } else {
      topics = (s.trendsDemo[s.trendTimeframe] || []).slice();
    }

    if (q) {
      topics = topics.filter(function (t) {
        return (t.topic + ' ' + t.category + ' ' + t.summary).toLowerCase().indexOf(q) !== -1;
      });
    }

    var liveNotice = isLive
      ? '<div class="alert alert--success">' +
        utils.icon('globe') +
        '<div><strong>Live Public Data Active:</strong> Real stories pulled from the keyless Hacker News Algolia API' +
        (s.liveTrendsCache ? ' · Last fetched ' + utils.formatTimestamp(s.liveTrendsCache.fetchedAt) : '') +
        '.</div></div>'
      : '<div class="alert alert--info">' +
        utils.icon('info') +
        '<div><strong>Demo Data Mode:</strong> Trend scores below are curated sample series. Switch to <strong>Live Public HN</strong> to fetch real Hacker News AI stories (requires internet access).</div></div>';

    var bodyHtml = '';
    if (isLive && s.trendError) {
      bodyHtml = ui.renderErrorState({
        title: 'Live Public Trends Unavailable',
        description:
          'We could not reach the Hacker News Algolia API (' +
          s.trendError +
          '). You can retry or safely switch back to Demo Data.',
        retryLabel: 'Retry live fetch',
        retryId: 'trend-retry-live',
        fallbackLabel: 'Use Demo Data',
        fallbackId: 'trend-fallback-demo'
      });
    } else if (topics.length === 0) {
      bodyHtml = ui.renderEmptyState({
        icon: 'trending',
        title: 'No matching trends',
        description: 'No topics match your current search query or timeframe.',
        actionLabel: 'Reset search',
        actionId: 'trend-reset-search'
      });
    } else {
      bodyHtml =
        '<div class="trends-top-grid">' +
        '<div class="card">' +
        '<div class="card-header"><h3 class="card-title">' +
        utils.icon('trending') +
        '<span>Topic Momentum (' +
        utils.escapeHtml(s.trendTimeframe) +
        ')</span></h3>' +
        '<span class="badge ' +
        (isLive ? 'badge--live' : 'badge--demo') +
        '">' +
        (isLive ? 'Live HN' : 'Demo') +
        '</span></div>' +
        charts.renderMomentumBars(topics) +
        '</div>' +
        '<div class="card">' +
        '<div class="card-header"><h3 class="card-title">' +
        utils.icon('sparkles') +
        '<span>Category Share</span></h3></div>' +
        charts.renderDonut(topics) +
        '</div></div>' +
        '<div class="trend-grid">' +
        topics
          .map(function (t) {
            return (
              '<article class="card card--interactive trend-card" data-trend-id="' +
              utils.escapeHtml(t.id) +
              '">' +
              '<div class="trend-card-head">' +
              '<div><span class="badge badge--accent" style="margin-bottom:6px;">' +
              utils.escapeHtml(t.category) +
              '</span>' +
              '<h3 class="trend-card-title">' +
              utils.escapeHtml(t.topic) +
              '</h3></div>' +
              '<span class="badge ' +
              (t.isLive ? 'badge--live' : 'badge--success') +
              '">' +
              utils.escapeHtml(t.changePct) +
              '</span></div>' +
              charts.renderSparkline(t.spark, t.id) +
              '<p class="text-xs text-secondary">' +
              utils.escapeHtml(t.summary) +
              '</p>' +
              '<div class="trend-metrics">' +
              '<span><strong>' +
              t.mentions +
              '</strong> mentions</span>' +
              '<span>Score <strong>' +
              t.momentum +
              '/100</strong></span></div></article>'
            );
          })
          .join('') +
        '</div>' +
        (isLive && liveStories.length > 0
          ? '<div class="card">' +
            '<div class="card-header"><h3 class="card-title">' +
            utils.icon('globe') +
            '<span>Top Real Hacker News AI Stories</span></h3>' +
            '<span class="badge badge--live">Live Source Links</span></div>' +
            '<div class="live-story-list">' +
            liveStories
              .map(function (st) {
                return (
                  '<div class="live-story-item">' +
                  '<div style="min-width:0;">' +
                  '<a class="font-semibold text-sm source-link" href="' +
                  utils.safeUrl(st.url) +
                  '" target="_blank" rel="noopener noreferrer">' +
                  utils.escapeHtml(st.title) +
                  utils.icon('external') +
                  '</a>' +
                  '<div class="meta-row" style="margin-top:4px;"><span>by ' +
                  utils.escapeHtml(st.author) +
                  '</span><span class="meta-sep">·</span><span>' +
                  utils.relativeTime(st.createdAt) +
                  '</span><span class="meta-sep">·</span><span>' +
                  st.comments +
                  ' comments</span></div></div>' +
                  '<span class="badge badge--accent">' +
                  st.points +
                  ' pts</span></div>'
                );
              })
              .join('') +
            '</div></div>'
          : '');
    }

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header">' +
      '<div><h2 class="section-title">AI Trend Tracker</h2>' +
      '<p class="section-desc">Track emerging topics, momentum curves, and category shifts. Click any card for details.</p></div>' +
      '<div class="section-actions">' +
      '<div class="segmented" role="group" aria-label="Trend data source">' +
      '<button type="button" class="segmented-btn ' +
      (!isLive ? 'is-active' : '') +
      '" data-source="demo">Demo Data</button>' +
      '<button type="button" class="segmented-btn ' +
      (isLive ? 'is-active' : '') +
      '" data-source="live-hn">Live Public HN</button>' +
      '</div>' +
      '<div class="segmented" role="group" aria-label="Timeframe">' +
      ['24h', '7d', '30d']
        .map(function (tf) {
          return (
            '<button type="button" class="segmented-btn ' +
            (s.trendTimeframe === tf ? 'is-active' : '') +
            '" data-tf="' +
            tf +
            '">' +
            tf +
            '</button>'
          );
        })
        .join('') +
      '</div></div></div>' +
      liveNotice +
      bodyHtml +
      '</div>';

    container.querySelectorAll('[data-source]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var mode = btn.getAttribute('data-source');
        if (mode === 'live-hn') {
          loadLiveTrends(container);
        } else {
          s.trendDataSource = 'demo';
          s.trendError = null;
          store.emit('dataSource');
          render(container);
        }
      });
    });

    container.querySelectorAll('[data-tf]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.trendTimeframe = btn.getAttribute('data-tf');
        if (s.trendDataSource === 'live-hn') {
          loadLiveTrends(container);
        } else {
          render(container);
        }
      });
    });

    var retryBtn = container.querySelector('#trend-retry-live');
    if (retryBtn) {
      retryBtn.addEventListener('click', function () {
        loadLiveTrends(container);
      });
    }

    var fallbackBtn = container.querySelector('#trend-fallback-demo');
    if (fallbackBtn) {
      fallbackBtn.addEventListener('click', function () {
        s.trendDataSource = 'demo';
        s.trendError = null;
        store.emit('dataSource');
        render(container);
      });
    }

    var resetSearch = container.querySelector('#trend-reset-search');
    if (resetSearch) {
      resetSearch.addEventListener('click', function () {
        s.searchQuery = '';
        var input = document.getElementById('global-search-input');
        if (input) input.value = '';
        render(container);
      });
    }

    container.querySelectorAll('[data-trend-id]').forEach(function (card) {
      card.addEventListener('click', function () {
        var id = card.getAttribute('data-trend-id');
        var found = topics.find(function (t) {
          return t.id === id;
        });
        if (found) openTrendDrawer(found);
      });
    });

    if (window.AstraTrio.autoLoadLiveTrends) {
      window.AstraTrio.autoLoadLiveTrends = false;
      loadLiveTrends(container);
    }
  }

  window.AstraTrio.views.trends = { render: render };
})();
