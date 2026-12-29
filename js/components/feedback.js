/* ============================================================================
   ASTRA-TRIO Feedback Modal, Data Sources Modal & Inline Thumbs Widget
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var api = window.AstraTrio.api;

  function renderThumbs(itemId, label) {
    var current = store.get().itemRatings[itemId] || '';
    return (
      '<div class="thumbs-group" aria-label="Rate ' +
      utils.escapeHtml(label || 'this item') +
      '">' +
      '<button type="button" class="thumb-btn ' +
      (current === 'up' ? 'is-up' : '') +
      '" data-rate-id="' +
      utils.escapeHtml(itemId) +
      '" data-rate-val="up" title="Helpful" aria-label="Mark helpful">' +
      utils.icon('thumbUp') +
      '</button>' +
      '<button type="button" class="thumb-btn ' +
      (current === 'down' ? 'is-down' : '') +
      '" data-rate-id="' +
      utils.escapeHtml(itemId) +
      '" data-rate-val="down" title="Needs improvement" aria-label="Mark not helpful">' +
      utils.icon('thumbDown') +
      '</button></div>'
    );
  }

  function bindThumbs(container) {
    container.querySelectorAll('[data-rate-id]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var id = btn.getAttribute('data-rate-id');
        var val = btn.getAttribute('data-rate-val');
        var next = store.rateItem(id, val);
        var group = btn.parentElement;
        group.querySelectorAll('.thumb-btn').forEach(function (b) {
          b.classList.remove('is-up', 'is-down');
          if (next && b.getAttribute('data-rate-val') === next) {
            b.classList.add(next === 'up' ? 'is-up' : 'is-down');
          }
        });
        if (next === 'up') {
          ui.toast('Thanks — marked as helpful.', 'success', 2000);
        } else if (next === 'down') {
          ui.toast('Feedback noted. We will refine future summaries.', 'info', 2200);
        }
      });
    });
  }

  function openFeedbackModal() {
    var recentCount = store.get().feedbackLog.length;
    var selectedRating = 5;

    var html =
      '<form id="feedback-form" style="display:flex;flex-direction:column;gap:16px;">' +
      '<div class="field">' +
      '<span class="field-label">How is your ASTRA-TRIO experience?</span>' +
      '<div class="rating-row" id="feedback-stars" role="radiogroup" aria-label="Rating out of 5">' +
      [1, 2, 3, 4, 5]
        .map(function (n) {
          return (
            '<button type="button" class="star-btn ' +
            (n <= selectedRating ? 'is-selected' : '') +
            '" data-star="' +
            n +
            '" aria-label="' +
            n +
            ' star">★</button>'
          );
        })
        .join('') +
      '</div></div>' +
      '<div class="field">' +
      '<label class="field-label" for="fb-category">Area</label>' +
      '<select id="fb-category" class="select" style="width:100%;">' +
      '<option value="General">General Platform</option>' +
      '<option value="News Genie">News Genie</option>' +
      '<option value="AI Assistant">AI Assistant</option>' +
      '<option value="AI Trend Tracker">AI Trend Tracker</option>' +
      '<option value="Instant Updates">Instant AI Updates</option>' +
      '<option value="Personalized Feed">Personalized AI Feed</option>' +
      '</select></div>' +
      '<div class="field">' +
      '<label class="field-label" for="fb-message">Feedback details</label>' +
      '<textarea id="fb-message" class="textarea" required placeholder="Share what works well, bugs you spotted, or features you want next..."></textarea>' +
      '<span class="field-hint">Stored locally in your browser' +
      (store.get().backendConnected ? ' and sent to /api/feedback.' : ' (connect the Express backend to persist centrally).') +
      '</span></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">' +
      '<span class="text-xs text-muted">' +
      recentCount +
      ' previous submission' +
      (recentCount === 1 ? '' : 's') +
      ' saved</span>' +
      '<div style="display:flex;gap:8px;">' +
      '<button type="button" class="btn btn-secondary btn-sm" id="fb-cancel">Cancel</button>' +
      '<button type="submit" class="btn btn-primary btn-sm">Submit Feedback</button>' +
      '</div></div></form>';

    ui.openModal({
      title: 'Send Feedback',
      subtitle: 'Help improve summaries, AI chat, and trend tracking.',
      html: html,
      onMount: function (body, close) {
        var starBtns = body.querySelectorAll('[data-star]');
        starBtns.forEach(function (btn) {
          btn.addEventListener('click', function () {
            selectedRating = Number(btn.getAttribute('data-star'));
            starBtns.forEach(function (b) {
              b.classList.toggle('is-selected', Number(b.getAttribute('data-star')) <= selectedRating);
            });
          });
        });

        body.querySelector('#fb-cancel').addEventListener('click', close);
        body.querySelector('#feedback-form').addEventListener('submit', function (e) {
          e.preventDefault();
          var message = body.querySelector('#fb-message').value.trim();
          var category = body.querySelector('#fb-category').value;
          if (!message) {
            ui.toast('Please add a brief feedback message first.', 'warning');
            return;
          }

          var entry = {
            id: utils.uid('fb'),
            rating: selectedRating,
            category: category,
            message: message,
            timestamp: new Date().toISOString()
          };

          store.addFeedback(entry);
          api.submitFeedback(entry).then(function (sentToBackend) {
            close();
            ui.toast(
              sentToBackend
                ? 'Feedback sent to server and saved locally. Thank you!'
                : 'Feedback saved locally. Thank you for helping improve ASTRA-TRIO!',
              'success',
              3600
            );
          });
        });
      }
    });
  }

  function openDataInfoModal() {
    var s = store.get();
    var html =
      '<div class="alert ' +
      (s.trendDataSource === 'live-hn' ? 'alert--success' : 'alert--warning') +
      '">' +
      utils.icon(s.trendDataSource === 'live-hn' ? 'globe' : 'info') +
      '<div><strong>Active Mode:</strong> ' +
      (s.backendConnected ? 'Express Backend Connected' : 'Standalone Frontend (No API Keys Exposed)') +
      ' · Trends: <strong>' +
      (s.trendDataSource === 'live-hn' ? 'Live Public Hacker News API' : 'Curated Demo Data') +
      '</strong></div></div>' +
      '<div class="field">' +
      '<span class="field-label">Transparency Guarantee</span>' +
      '<p class="text-sm text-secondary">ASTRA-TRIO never fabricates live news, live trend numbers, or hidden API calls. Demo records are clearly marked, and publisher links point to real, verifiable news/research hubs.</p>' +
      '</div>' +
      '<div class="field">' +
      '<span class="field-label">Security &amp; Backend Ready</span>' +
      '<p class="text-sm text-secondary">All third-party API keys belong inside <code>backend/.env</code> (excluded by <code>.gitignore</code>). The included Node.js + Express backend proxies <code>/api/news</code>, <code>/api/trends</code>, <code>/api/updates</code>, <code>/api/assistant</code>, and <code>/api/feedback</code>.</p>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:8px;">' +
      '<button type="button" class="btn btn-secondary btn-sm" id="di-close">Close</button>' +
      '<button type="button" class="btn btn-primary btn-sm" id="di-open-trends">Open Trend Tracker</button>' +
      '</div>';

    ui.openModal({
      title: 'Data Sources & Transparency',
      subtitle: 'How ASTRA-TRIO separates demo records from real public API data.',
      html: html,
      onMount: function (body, close) {
        body.querySelector('#di-close').addEventListener('click', close);
        body.querySelector('#di-open-trends').addEventListener('click', function () {
          close();
          window.location.hash = '#/trends';
        });
      }
    });
  }

  window.AstraTrio.feedback = {
    renderThumbs: renderThumbs,
    bindThumbs: bindThumbs,
    openFeedbackModal: openFeedbackModal,
    openDataInfoModal: openDataInfoModal
  };
})();
