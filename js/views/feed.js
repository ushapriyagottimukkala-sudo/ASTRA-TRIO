/* ============================================================================
   ASTRA-TRIO View: Personalized AI Feed
   Interest selector persisted in localStorage, dynamic match scoring,
   "Why you're seeing this" explanations, and Saved Queue tab.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var CONFIG = window.AstraTrio.CONFIG;
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var feedback = window.AstraTrio.feedback;

  function scoreItem(item, interests) {
    if (!interests.length) return { score: 0, matched: [] };
    var matched = [];
    interests.forEach(function (topic) {
      var low = topic.toLowerCase();
      var inCat = item.category.toLowerCase() === low;
      var inTags = item.tags.some(function (tag) {
        return tag.toLowerCase() === low;
      });
      if (inCat || inTags) {
        matched.push(topic);
      }
    });
    if (matched.length === 0) return { score: 0, matched: [] };
    var score = Math.min(99, 45 + matched.length * 18 + Math.round(item.popularity * 0.12));
    return { score: score, matched: matched };
  }

  function render(container) {
    var s = store.get();
    var q = (s.searchQuery || '').trim().toLowerCase();

    var items = [];
    if (s.feedTab === 'saved') {
      items = s.news
        .filter(function (n) {
          return store.isBookmarked(n.id);
        })
        .map(function (n) {
          var m = scoreItem(n, s.interests);
          return { item: n, score: m.score, matched: m.matched };
        });
    } else {
      items = s.news
        .map(function (n) {
          var m = scoreItem(n, s.interests);
          return { item: n, score: m.score, matched: m.matched };
        })
        .filter(function (entry) {
          return entry.score > 0;
        })
        .sort(function (a, b) {
          return b.score - a.score || b.item.popularity - a.item.popularity;
        });
    }

    if (q) {
      items = items.filter(function (entry) {
        var n = entry.item;
        return (n.title + ' ' + n.excerpt + ' ' + n.category + ' ' + n.tags.join(' ')).toLowerCase().indexOf(q) !== -1;
      });
    }

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header">' +
      '<div><h2 class="section-title">Personalized AI Feed</h2>' +
      '<p class="section-desc">Tune your interests to re-rank stories in real time. Preferences are saved automatically.</p></div>' +
      '<div class="section-actions">' +
      '<div class="segmented" role="tablist">' +
      '<button type="button" class="segmented-btn ' +
      (s.feedTab === 'recommended' ? 'is-active' : '') +
      '" data-feed-tab="recommended">For You (' +
      (s.feedTab === 'recommended' ? items.length : s.news.filter(function (n) { return scoreItem(n, s.interests).score > 0; }).length) +
      ')</button>' +
      '<button type="button" class="segmented-btn ' +
      (s.feedTab === 'saved' ? 'is-active' : '') +
      '" data-feed-tab="saved">Saved (' +
      s.bookmarks.length +
      ')</button>' +
      '</div></div></div>' +
      '<div class="feed-layout">' +
      /* Left Interest Tuner */
      '<aside class="card interest-panel">' +
      '<div class="card-header" style="margin-bottom:0;">' +
      '<h3 class="card-title">' +
      utils.icon('sliders') +
      '<span>Your Interests</span></h3>' +
      '<span class="badge badge--accent">' +
      s.interests.length +
      ' active</span></div>' +
      '<p class="text-xs text-muted">Select topics to shape your feed rankings and match explanations.</p>' +
      '<div class="interest-grid">' +
      CONFIG.interestTopics
        .map(function (topic) {
          var selected = s.interests.indexOf(topic) !== -1;
          return (
            '<button type="button" class="interest-chip ' +
            (selected ? 'is-selected' : '') +
            '" data-interest="' +
            utils.escapeHtml(topic) +
            '">' +
            (selected ? '✓ ' : '+ ') +
            utils.escapeHtml(topic) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="divider" style="margin:4px 0;"></div>' +
      '<label class="toggle">' +
      '<input type="checkbox" id="toggle-match-reason" ' +
      (s.feedPrefs.showMatchReason ? 'checked' : '') +
      ' />' +
      '<span class="toggle-track"></span>' +
      '<span>Show "Why you see this"</span></label>' +
      '<div style="display:flex;gap:8px;">' +
      '<button type="button" class="btn btn-secondary btn-xs" style="flex:1;" id="btn-reset-interests">Reset defaults</button>' +
      '<button type="button" class="btn btn-ghost btn-xs" id="btn-clear-interests">Clear all</button>' +
      '</div></aside>' +
      /* Right Ranked Feed */
      '<section class="feed-list">' +
      (items.length === 0
        ? ui.renderEmptyState({
            icon: s.feedTab === 'saved' ? 'bookmark' : 'sparkles',
            title:
              s.feedTab === 'saved'
                ? 'Your saved queue is empty'
                : s.interests.length === 0
                  ? 'Select at least one interest'
                  : 'No matching stories right now',
            description:
              s.feedTab === 'saved'
                ? 'Bookmark any story in News Genie or your Personalized Feed to read it later.'
                : 'Pick topics on the left or restore the default interest bundle to populate your feed.',
            actionLabel: s.feedTab === 'saved' ? 'Browse News Genie' : 'Restore default interests',
            actionId: 'feed-empty-action'
          })
        : items
            .map(function (entry) {
              var n = entry.item;
              var saved = store.isBookmarked(n.id);
              return (
                '<article class="card card--interactive news-card">' +
                '<div class="news-card-top">' +
                '<div class="news-card-tags">' +
                '<span class="badge badge--accent">' +
                utils.escapeHtml(n.category) +
                '</span>' +
                '<span class="badge badge--demo">Demo</span>' +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:10px;">' +
                (entry.score > 0
                  ? '<div class="match-bar" title="Estimated relevance from your selected interests">' +
                    '<span>' +
                    entry.score +
                    '% match</span>' +
                    '<span class="match-meter"><span style="width:' +
                    entry.score +
                    '%"></span></span></div>'
                  : '') +
                '<button type="button" class="icon-btn icon-btn--xs ' +
                (saved ? 'is-active' : '') +
                '" data-feed-bookmark="' +
                utils.escapeHtml(n.id) +
                '" aria-label="Toggle bookmark">' +
                utils.icon(saved ? 'bookmarkFilled' : 'bookmark') +
                '</button></div></div>' +
                '<h3 class="news-card-title">' +
                utils.escapeHtml(n.title) +
                '</h3>' +
                '<p class="news-card-excerpt">' +
                utils.escapeHtml(n.aiSummary.tldr) +
                '</p>' +
                (s.feedPrefs.showMatchReason && entry.matched.length > 0
                  ? '<div class="alert alert--info" style="padding:8px 12px;">' +
                    utils.icon('sparkles') +
                    '<span class="text-xs"><strong>Why you see this:</strong> Matches your interests in ' +
                    utils.escapeHtml(entry.matched.join(', ')) +
                    '.</span></div>'
                  : '') +
                '<div class="news-card-footer">' +
                '<div class="meta-row">' +
                '<a class="source-link" href="' +
                utils.safeUrl(n.sourceUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                utils.escapeHtml(n.sourceName) +
                utils.icon('external') +
                '</a>' +
                '<span class="meta-sep">·</span>' +
                '<span>' +
                utils.relativeTime(n.publishedAt) +
                '</span>' +
                '<span class="meta-sep">·</span>' +
                '<span>' +
                utils.escapeHtml(n.readTime) +
                '</span></div>' +
                feedback.renderThumbs('feed-' + n.id, 'recommendation') +
                '</div></article>'
              );
            })
            .join('')) +
      '</section></div></div>';

    container.querySelectorAll('[data-feed-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        s.feedTab = btn.getAttribute('data-feed-tab');
        render(container);
      });
    });

    container.querySelectorAll('[data-interest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        store.toggleInterest(btn.getAttribute('data-interest'));
        render(container);
      });
    });

    container.querySelector('#toggle-match-reason').addEventListener('change', function (e) {
      store.setFeedPref('showMatchReason', e.target.checked);
      render(container);
    });

    container.querySelector('#btn-reset-interests').addEventListener('click', function () {
      store.resetInterests();
      ui.toast('Restored default interest topics.', 'success', 2000);
      render(container);
    });

    container.querySelector('#btn-clear-interests').addEventListener('click', function () {
      store.clearInterests();
      ui.toast('Cleared all interests.', 'info', 2000);
      render(container);
    });

    container.querySelectorAll('[data-feed-bookmark]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var added = store.toggleBookmark(btn.getAttribute('data-feed-bookmark'));
        ui.toast(added ? 'Saved to bookmarks.' : 'Removed from bookmarks.', added ? 'success' : 'info', 1800);
        render(container);
      });
    });

    var emptyAction = container.querySelector('#feed-empty-action');
    if (emptyAction) {
      emptyAction.addEventListener('click', function () {
        if (s.feedTab === 'saved') {
          window.location.hash = '#/news';
        } else {
          store.resetInterests();
          render(container);
        }
      });
    }

    feedback.bindThumbs(container);
  }

  window.AstraTrio.views.feed = { render: render };
})();
