/* ============================================================================
   ASTRA-TRIO View: Overview Dashboard
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var charts = window.AstraTrio.charts;
  var ui = window.AstraTrio.ui;

  var ASK_ASTRA_SUGGESTIONS = [
    "Summarize today's top stories",
    "What's trending in AI?",
    'Show the latest technology updates'
  ];

  function launchAssistant(promptText) {
    var trimmed = String(promptText || '').trim();
    if (!trimmed) {
      ui.toast('Type a question or pick a suggestion first.', 'info', 2000);
      return;
    }
    window.AstraTrio.pendingPrompt = trimmed;
    window.location.hash = '#/assistant';
  }

  function render(container) {
    var s = store.get();
    var unreadCount = store.getUnreadCount();
    var topTrends = (s.trendsDemo[s.trendTimeframe] || []).slice(0, 4);
    var topNews = s.news.slice(0, 3);
    var recentUpdates = s.updates.slice(0, 3);

    container.innerHTML =
      '<div class="view-container view-enter">' +
      /* Hero Banner (Two-Column Balanced Layout) */
      '<section class="hero-banner">' +
      '<div class="hero-content">' +
      '<span class="hero-eyebrow">' +
      utils.icon('sparkles') +
      '<span>AI-Powered Information Workspace</span></span>' +
      '<h2 class="hero-title">Welcome to <span class="hero-gradient-text">ASTRA-TRIO</span></h2>' +
      '<p class="hero-subtitle">Discover curated news summaries, ask questions via AI chat, track emerging AI topics, and personalize your briefing feed — with transparent demo vs. live data labeling.</p>' +
      '<div class="hero-actions">' +
      '<a href="#/news" class="btn btn-primary">' +
      utils.icon('newspaper') +
      '<span>Explore News Genie</span></a>' +
      '<a href="#/assistant" class="btn btn-secondary">' +
      utils.icon('message') +
      '<span>Open Assistant</span></a>' +
      '</div></div>' +
      /* Compact "Ask Astra" Assistant Card */
      '<aside class="ask-astra-card" aria-label="Ask Astra quick assistant">' +
      '<div class="ask-astra-header">' +
      '<div class="ask-astra-title-group">' +
      '<span class="ask-astra-badge-icon" aria-hidden="true">' +
      utils.icon('sparkles') +
      '</span>' +
      '<div>' +
      '<h3 class="ask-astra-title">Ask Astra</h3>' +
      '<p class="ask-astra-desc">Your intelligent companion for news and trends.</p>' +
      '</div></div>' +
      '<span class="badge badge--demo">Demo</span>' +
      '</div>' +
      '<form class="ask-astra-form" id="ask-astra-form" autocomplete="off">' +
      '<input type="text" id="ask-astra-input" class="ask-astra-input" placeholder="Ask anything about today\'s news..." aria-label="Ask anything about today\'s news" />' +
      '<button type="submit" class="ask-astra-send-btn" id="ask-astra-send-btn" aria-label="Send question" title="Send question">' +
      utils.icon('send') +
      '</button>' +
      '</form>' +
      '<div class="ask-astra-chips" role="group" aria-label="Suggested questions">' +
      ASK_ASTRA_SUGGESTIONS.map(function (prompt) {
        return (
          '<button type="button" class="ask-astra-chip" data-quick-prompt="' +
          utils.escapeHtml(prompt) +
          '">' +
          utils.escapeHtml(prompt) +
          '</button>'
        );
      }).join('') +
      '</div>' +
      '</aside>' +
      '</section>' +
      /* KPI Row */
      '<section class="kpi-grid" aria-label="Workspace metrics">' +
      '<div class="card kpi-card">' +
      '<div class="kpi-top"><span class="kpi-label">News Genie Stories</span><span class="kpi-icon">' +
      utils.icon('newspaper') +
      '</span></div>' +
      '<div class="kpi-value">' +
      s.news.length +
      '</div>' +
      '<div class="kpi-foot"><span class="badge badge--demo">Demo</span><span>With source links &amp; TL;DRs</span></div></div>' +
      '<div class="card kpi-card">' +
      '<div class="kpi-top"><span class="kpi-label">Unread Updates</span><span class="kpi-icon">' +
      utils.icon('zap') +
      '</span></div>' +
      '<div class="kpi-value">' +
      unreadCount +
      '</div>' +
      '<div class="kpi-foot"><span>' +
      s.updates.length +
      ' total alerts</span><span>·</span><a href="#/updates" class="text-accent font-semibold">Open stream</a></div></div>' +
      '<div class="card kpi-card">' +
      '<div class="kpi-top"><span class="kpi-label">Saved Bookmarks</span><span class="kpi-icon">' +
      utils.icon('bookmark') +
      '</span></div>' +
      '<div class="kpi-value">' +
      s.bookmarks.length +
      '</div>' +
      '<div class="kpi-foot"><span>Persisted locally</span><span>·</span><a href="#/feed" class="text-accent font-semibold">View saved</a></div></div>' +
      '<div class="card kpi-card">' +
      '<div class="kpi-top"><span class="kpi-label">Active Interests</span><span class="kpi-icon">' +
      utils.icon('sliders') +
      '</span></div>' +
      '<div class="kpi-value">' +
      s.interests.length +
      '</div>' +
      '<div class="kpi-foot"><span>Personalizing feed</span><span>·</span><a href="#/feed" class="text-accent font-semibold">Tune topics</a></div></div>' +
      '</section>' +
      /* Main Overview Grid */
      '<section class="overview-grid">' +
      '<div class="overview-stack">' +
      /* Spotlight News */
      '<div class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      utils.icon('newspaper') +
      '<span>Spotlight from News Genie</span></h3>' +
      '<a href="#/news" class="btn btn-ghost btn-xs">View all →</a></div>' +
      '<div class="mini-news-list">' +
      topNews
        .map(function (item) {
          return (
            '<article class="mini-news-item">' +
            '<div class="meta-row">' +
            '<span class="badge badge--accent">' +
            utils.escapeHtml(item.category) +
            '</span>' +
            '<span class="badge badge--demo">Demo</span>' +
            '<span class="meta-sep">·</span>' +
            '<span>' +
            utils.relativeTime(item.publishedAt) +
            '</span></div>' +
            '<h4 class="mini-news-title">' +
            utils.escapeHtml(item.title) +
            '</h4>' +
            '<p class="text-xs text-secondary">' +
            utils.escapeHtml(item.aiSummary.tldr) +
            '</p>' +
            '<div class="meta-row">' +
            '<a class="source-link" href="' +
            utils.safeUrl(item.sourceUrl) +
            '" target="_blank" rel="noopener noreferrer">' +
            utils.escapeHtml(item.sourceName) +
            utils.icon('external') +
            '</a>' +
            '<span class="meta-sep">·</span>' +
            '<span>' +
            utils.escapeHtml(item.readTime) +
            '</span></div></article>'
          );
        })
        .join('') +
      '</div></div>' +
      /* Recent Updates */
      '<div class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      utils.icon('zap') +
      '<span>Latest Instant Updates</span></h3>' +
      '<a href="#/updates" class="btn btn-ghost btn-xs">Open timeline →</a></div>' +
      '<div class="mini-news-list">' +
      recentUpdates
        .map(function (u) {
          var isUnread = s.readUpdates.indexOf(u.id) === -1;
          return (
            '<article class="mini-news-item">' +
            '<div class="meta-row">' +
            '<span class="badge badge--' +
            (u.type === 'breaking' ? 'danger' : u.type === 'policy' ? 'demo' : 'info') +
            '">' +
            utils.escapeHtml(u.type.toUpperCase()) +
            '</span>' +
            (isUnread ? '<span class="badge badge--accent">Unread</span>' : '') +
            '<span class="meta-sep">·</span>' +
            '<span>' +
            utils.relativeTime(u.timestamp) +
            '</span></div>' +
            '<h4 class="mini-news-title">' +
            utils.escapeHtml(u.title) +
            '</h4>' +
            '<p class="text-xs text-secondary">' +
            utils.escapeHtml(u.summary) +
            '</p></article>'
          );
        })
        .join('') +
      '</div></div></div>' +
      /* Right Column: Trend Momentum + Category Mix */
      '<div class="overview-stack">' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      utils.icon('trending') +
      '<span>Trending Momentum (' +
      utils.escapeHtml(s.trendTimeframe) +
      ')</span></h3>' +
      '<a href="#/trends" class="btn btn-ghost btn-xs">Full tracker →</a></div>' +
      '<p class="text-xs text-muted" style="margin-bottom:14px;">Sample momentum scores shown by default. Switch to live public Hacker News data inside AI Trend Tracker.</p>' +
      charts.renderMomentumBars(topTrends) +
      '</div>' +
      '<div class="card">' +
      '<div class="card-header">' +
      '<h3 class="card-title">' +
      utils.icon('sparkles') +
      '<span>Coverage by Category</span></h3>' +
      '<span class="badge badge--neutral">' +
      s.news.length +
      ' items</span></div>' +
      charts.renderDonut(s.news) +
      '</div></div></section></div>';

    var form = container.querySelector('#ask-astra-form');
    var input = container.querySelector('#ask-astra-input');

    if (form && input) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        launchAssistant(input.value);
      });
    }

    container.querySelectorAll('[data-quick-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        launchAssistant(btn.getAttribute('data-quick-prompt'));
      });
    });
  }

  window.AstraTrio.views.overview = { render: render };
})();
