/* ============================================================================
   ASTRA-TRIO View: News Genie
   Discovery, search, category filters, sorting, expandable AI summaries,
   bookmarks, source links, timestamps, and thumbs feedback.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var CONFIG = window.AstraTrio.CONFIG;
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var feedback = window.AstraTrio.feedback;

  function getFilteredNews() {
    var s = store.get();
    var q = (s.searchQuery || '').trim().toLowerCase();

    var list = s.news.filter(function (item) {
      if (s.newsCategory !== 'All' && item.category !== s.newsCategory) return false;
      if (s.newsSort === 'saved' && !store.isBookmarked(item.id)) return false;
      if (q) {
        var hay = (
          item.title +
          ' ' +
          item.excerpt +
          ' ' +
          item.category +
          ' ' +
          item.sourceName +
          ' ' +
          item.tags.join(' ')
        ).toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });

    list.sort(function (a, b) {
      if (s.newsSort === 'popular') return b.popularity - a.popularity;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
    return list;
  }

  function renderCard(item) {
    var s = store.get();
    var saved = store.isBookmarked(item.id);
    var expanded = Boolean(s.expandedSummaries[item.id]);

    var summaryHtml = expanded
      ? '<div class="ai-summary-box">' +
        '<div class="ai-summary-label">' +
        utils.icon('sparkles') +
        '<span>AI Summary (Demo Preview)</span></div>' +
        '<p class="font-medium">' +
        utils.escapeHtml(item.aiSummary.tldr) +
        '</p>' +
        '<ul class="ai-summary-points">' +
        item.aiSummary.bullets
          .map(function (b) {
            return '<li>' + utils.escapeHtml(b) + '</li>';
          })
          .join('') +
        '</ul></div>'
      : '';

    return (
      '<article class="card card--interactive news-card">' +
      '<div class="news-card-top">' +
      '<div class="news-card-tags">' +
      '<span class="badge badge--accent">' +
      utils.escapeHtml(item.category) +
      '</span>' +
      '<span class="badge badge--demo">Demo</span>' +
      '</div>' +
      '<button type="button" class="icon-btn icon-btn--xs ' +
      (saved ? 'is-active' : '') +
      '" data-bookmark="' +
      utils.escapeHtml(item.id) +
      '" aria-label="' +
      (saved ? 'Remove bookmark' : 'Save bookmark') +
      '" title="' +
      (saved ? 'Bookmarked' : 'Save for later') +
      '">' +
      utils.icon(saved ? 'bookmarkFilled' : 'bookmark') +
      '</button></div>' +
      '<h3 class="news-card-title">' +
      utils.escapeHtml(item.title) +
      '</h3>' +
      '<div class="meta-row">' +
      '<a class="source-link" href="' +
      utils.safeUrl(item.sourceUrl) +
      '" target="_blank" rel="noopener noreferrer">' +
      utils.escapeHtml(item.sourceName) +
      utils.icon('external') +
      '</a>' +
      '<span class="meta-sep">·</span>' +
      '<time datetime="' +
      utils.escapeHtml(item.publishedAt) +
      '" title="' +
      utils.escapeHtml(utils.formatTimestamp(item.publishedAt)) +
      '">' +
      utils.relativeTime(item.publishedAt) +
      '</time>' +
      '<span class="meta-sep">·</span>' +
      '<span>' +
      utils.escapeHtml(item.readTime) +
      '</span></div>' +
      '<p class="news-card-excerpt">' +
      utils.escapeHtml(item.excerpt) +
      '</p>' +
      summaryHtml +
      '<div class="news-card-footer">' +
      '<div class="news-card-actions">' +
      '<button type="button" class="btn ' +
      (expanded ? 'btn-soft' : 'btn-secondary') +
      ' btn-xs" data-toggle-summary="' +
      utils.escapeHtml(item.id) +
      '">' +
      utils.icon('sparkles') +
      '<span>' +
      (expanded ? 'Hide summary' : 'Summarize') +
      '</span></button>' +
      '<button type="button" class="btn btn-ghost btn-xs" data-copy-summary="' +
      utils.escapeHtml(item.id) +
      '" title="Copy TL;DR & source">' +
      utils.icon('copy') +
      '</button></div>' +
      feedback.renderThumbs('news-' + item.id, 'summary') +
      '</div></article>'
    );
  }

  function render(container) {
    var s = store.get();
    var filtered = getFilteredNews();
    var allExpanded =
      filtered.length > 0 &&
      filtered.every(function (item) {
        return Boolean(s.expandedSummaries[item.id]);
      });

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header">' +
      '<div>' +
      '<h2 class="section-title">News Genie</h2>' +
      '<p class="section-desc">Curated discovery with instant expandable summaries, source hubs, and timestamps. Showing ' +
      filtered.length +
      ' of ' +
      s.news.length +
      ' sample stories.</p></div>' +
      '<div class="section-actions">' +
      '<select id="news-sort-select" class="select" aria-label="Sort news stories">' +
      '<option value="latest" ' +
      (s.newsSort === 'latest' ? 'selected' : '') +
      '>Sort: Latest</option>' +
      '<option value="popular" ' +
      (s.newsSort === 'popular' ? 'selected' : '') +
      '>Sort: Most Read</option>' +
      '<option value="saved" ' +
      (s.newsSort === 'saved' ? 'selected' : '') +
      '>Filter: Saved (' +
      s.bookmarks.length +
      ')</option>' +
      '</select>' +
      '<button type="button" class="btn btn-secondary btn-sm" id="news-expand-all">' +
      utils.icon('sparkles') +
      '<span>' +
      (allExpanded ? 'Collapse all summaries' : 'Expand all summaries') +
      '</span></button></div></div>' +
      '<div class="filter-bar">' +
      '<div class="pill-group" role="tablist" aria-label="News categories">' +
      CONFIG.categories
        .map(function (cat) {
          return (
            '<button type="button" class="pill ' +
            (s.newsCategory === cat ? 'is-active' : '') +
            '" data-news-cat="' +
            utils.escapeHtml(cat) +
            '">' +
            utils.escapeHtml(cat) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      (s.searchQuery
        ? '<button type="button" class="btn btn-ghost btn-xs" id="news-clear-search">Clear search "' +
          utils.escapeHtml(s.searchQuery) +
          '" ×</button>'
        : '') +
      '</div>' +
      (filtered.length === 0
        ? ui.renderEmptyState({
            icon: 'newspaper',
            title: s.newsSort === 'saved' ? 'No saved stories match' : 'No matching stories found',
            description:
              s.newsSort === 'saved'
                ? 'Bookmark articles in News Genie to build your reading queue.'
                : 'Try clearing your search query or selecting the "All" category.',
            actionLabel: 'Reset filters',
            actionId: 'news-reset-filters'
          })
        : '<div class="news-grid">' + filtered.map(renderCard).join('') + '</div>') +
      '</div>';

    container.querySelectorAll('[data-news-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.newsCategory = btn.getAttribute('data-news-cat');
        render(container);
      });
    });

    var sortEl = container.querySelector('#news-sort-select');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        s.newsSort = sortEl.value;
        render(container);
      });
    }

    var expandAllBtn = container.querySelector('#news-expand-all');
    if (expandAllBtn) {
      expandAllBtn.addEventListener('click', function () {
        var anyCollapsed = filtered.some(function (item) {
          return !s.expandedSummaries[item.id];
        });
        filtered.forEach(function (item) {
          s.expandedSummaries[item.id] = anyCollapsed;
        });
        render(container);
        ui.toast(anyCollapsed ? 'Expanded all visible summaries.' : 'Collapsed summaries.', 'info', 1800);
      });
    }

    var clearSearchBtn = container.querySelector('#news-clear-search');
    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', function () {
        s.searchQuery = '';
        var input = document.getElementById('global-search-input');
        if (input) input.value = '';
        render(container);
      });
    }

    var resetBtn = container.querySelector('#news-reset-filters');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        s.newsCategory = 'All';
        s.newsSort = 'latest';
        s.searchQuery = '';
        var input = document.getElementById('global-search-input');
        if (input) input.value = '';
        render(container);
      });
    }

    container.querySelectorAll('[data-bookmark]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-bookmark');
        var added = store.toggleBookmark(id);
        ui.toast(added ? 'Story saved to your reading queue.' : 'Removed from bookmarks.', added ? 'success' : 'info', 2000);
        render(container);
      });
    });

    container.querySelectorAll('[data-toggle-summary]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-toggle-summary');
        s.expandedSummaries[id] = !s.expandedSummaries[id];
        render(container);
      });
    });

    container.querySelectorAll('[data-copy-summary]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-copy-summary');
        var item = s.news.find(function (n) {
          return n.id === id;
        });
        if (!item) return;
        var text = item.title + '\n' + item.aiSummary.tldr + '\nSource: ' + item.sourceName + ' (' + item.sourceUrl + ')';
        utils
          .copyText(text)
          .then(function () {
            ui.toast('Summary & source copied to clipboard.', 'success', 2000);
          })
          .catch(function () {
            ui.toast('Could not copy automatically.', 'warning');
          });
      });
    });

    feedback.bindThumbs(container);
  }

  window.AstraTrio.views.news = { render: render };
})();
