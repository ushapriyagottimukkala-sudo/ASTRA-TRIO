/* ============================================================================
   ASTRA-TRIO Data Adapter Layer
   ----------------------------------------------------------------------------
   Priority order:
   1. Optional Node.js + Express backend (/api/*) when running over HTTP.
   2. Opt-in keyless public Hacker News Algolia API for real AI/Tech trends.
   3. Clearly labeled curated DEMO_DATA fallback (works even over file://).
   Zero API keys are stored or transmitted from the frontend.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  var CONFIG = window.AstraTrio.CONFIG;
  var DEMO = window.AstraTrio.DEMO_DATA;
  var store = window.AstraTrio.store;

  function canTryRelativeApi() {
    return window.location.protocol === 'http:' || window.location.protocol === 'https:';
  }

  function fetchWithTimeout(url, options, timeoutMs) {
    var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var opts = Object.assign({}, options || {});
    if (controller) opts.signal = controller.signal;

    var timer = controller
      ? setTimeout(function () {
          controller.abort();
        }, timeoutMs || 5000)
      : null;

    return fetch(url, opts).finally(function () {
      if (timer) clearTimeout(timer);
    });
  }

  // Silently check whether the Express backend is available on the same origin.
  function probeBackend() {
    if (!canTryRelativeApi()) return Promise.resolve(false);
    return fetchWithTimeout(CONFIG.apiBaseUrl + '/health', {}, 1800)
      .then(function (res) {
        if (!res.ok) return false;
        return res.json();
      })
      .then(function (data) {
        var connected = Boolean(data && data.status === 'ok');
        var s = store.get();
        s.backendConnected = connected;
        s.aiConfigured = Boolean(connected && data.configured && data.configured.aiApiKey);
        s.aiProvider = (connected && data.configured && data.configured.aiProvider) || null;
        s.aiModel = (connected && data.configured && data.configured.aiModel) || null;
        store.emit('backend');
        return connected;
      })
      .catch(function () {
        var s = store.get();
        s.backendConnected = false;
        s.aiConfigured = false;
        s.aiProvider = null;
        s.aiModel = null;
        return false;
      });
  }

  function getNews() {
    if (store.get().backendConnected) {
      return fetchWithTimeout(CONFIG.apiBaseUrl + '/news', {}, 4000)
        .then(function (res) {
          if (!res.ok) throw new Error('News API error');
          return res.json();
        })
        .then(function (payload) {
          if (payload && Array.isArray(payload.items)) {
            store.get().news = payload.items;
            return { items: payload.items, source: payload.source || 'backend-demo' };
          }
          throw new Error('Unexpected news payload');
        })
        .catch(function () {
          return { items: DEMO.news.slice(), source: 'demo' };
        });
    }
    return Promise.resolve({ items: DEMO.news.slice(), source: 'demo' });
  }

  function getUpdates() {
    if (store.get().backendConnected) {
      return fetchWithTimeout(CONFIG.apiBaseUrl + '/updates', {}, 4000)
        .then(function (res) {
          if (!res.ok) throw new Error('Updates API error');
          return res.json();
        })
        .then(function (payload) {
          if (payload && Array.isArray(payload.items)) {
            store.get().updates = payload.items;
            return { items: payload.items, source: payload.source || 'backend-demo' };
          }
          throw new Error('Unexpected updates payload');
        })
        .catch(function () {
          return { items: DEMO.updates.slice(), source: 'demo' };
        });
    }
    return Promise.resolve({ items: DEMO.updates.slice(), source: 'demo' });
  }

  // Transform real Hacker News stories into structured topic trends
  function aggregateLiveTrends(hits) {
    var buckets = [
      { id: 'hn-llm', topic: 'LLMs & Reasoning', category: 'AI & ML', keywords: ['llm', 'gpt', 'claude', 'gemini', 'model', 'reasoning', 'transformer', 'ai'] },
      { id: 'hn-agents', topic: 'AI Agents & Coding', category: 'AI & ML', keywords: ['agent', 'copilot', 'coding', 'cursor', 'workflow', 'mcp', 'autonomous'] },
      { id: 'hn-local', topic: 'Local / Open Weights', category: 'Technology', keywords: ['local', 'llama', 'ollama', 'open-source', 'open source', 'quantiz', 'weights', 'mistral'] },
      { id: 'hn-sec', topic: 'Security & Privacy', category: 'Business', keywords: ['security', 'privacy', 'auth', 'encrypt', 'vuln', 'breach', 'api'] },
      { id: 'hn-sci', topic: 'Science & Chips', category: 'Science', keywords: ['gpu', 'chip', 'cuda', 'nvidia', 'research', 'paper', 'quantum', 'climate'] },
      { id: 'hn-web', topic: 'Web & Dev Tooling', category: 'Technology', keywords: ['web', 'browser', 'node', 'javascript', 'css', 'rust', 'linux', 'sqlite'] }
    ];

    var stats = buckets.map(function (b) {
      return {
        id: b.id,
        topic: b.topic,
        category: b.category,
        keywords: b.keywords,
        mentions: 0,
        points: 0,
        matchedTitles: []
      };
    });

    hits.forEach(function (hit) {
      var title = (hit.title || '').toLowerCase();
      var pts = Number(hit.points) || 0;
      stats.forEach(function (bucket) {
        var matched = bucket.keywords.some(function (kw) {
          return title.indexOf(kw) !== -1;
        });
        if (matched) {
          bucket.mentions += 1;
          bucket.points += pts;
          if (bucket.matchedTitles.length < 2) {
            bucket.matchedTitles.push(hit.title);
          }
        }
      });
    });

    var maxScore = stats.reduce(function (m, s) {
      return Math.max(m, s.points + s.mentions * 25);
    }, 1);

    return stats
      .filter(function (s) {
        return s.mentions > 0;
      })
      .sort(function (a, b) {
        return b.points + b.mentions * 25 - (a.points + a.mentions * 25);
      })
      .map(function (s) {
        var score = s.points + s.mentions * 25;
        var momentum = Math.max(18, Math.min(100, Math.round((score / maxScore) * 100)));
        return {
          id: s.id,
          topic: s.topic,
          category: s.category,
          momentum: momentum,
          changePct: s.points + ' pts',
          mentions: s.mentions,
          sentiment: 'Live HN',
          sourceName: 'Hacker News',
          sourceUrl: 'https://news.ycombinator.com/',
          spark: [
            Math.max(10, momentum - 28),
            Math.max(12, momentum - 21),
            Math.max(15, momentum - 16),
            Math.max(18, momentum - 10),
            Math.max(20, momentum - 7),
            Math.max(20, momentum - 3),
            momentum
          ],
          summary:
            s.matchedTitles.length > 0
              ? 'Derived from live Hacker News stories including: "' + s.matchedTitles.join('" and "') + '".'
              : 'Aggregated from live Hacker News API search results.',
          relatedTags: [s.category, 'Live Public Data'],
          isLive: true
        };
      });
  }

  function fetchLiveHackerNewsTrends(timeframe) {
    var secondsMap = {
      '24h': 86400,
      '7d': 86400 * 7,
      '30d': 86400 * 30
    };
    var since = Math.floor(Date.now() / 1000) - (secondsMap[timeframe] || 86400);
    var queryUrl =
      CONFIG.hnAlgoliaUrl +
      '?query=AI&tags=story&hitsPerPage=40&numericFilters=created_at_i>' +
      since;

    var requestUrl = store.get().backendConnected
      ? CONFIG.apiBaseUrl + '/trends?mode=live&timeframe=' + encodeURIComponent(timeframe)
      : queryUrl;

    return fetchWithTimeout(requestUrl, {}, 7000).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    }).then(function (data) {
      // Backend-normalized response shape
      if (data && Array.isArray(data.topics) && Array.isArray(data.stories)) {
        return {
          topics: data.topics,
          stories: data.stories,
          fetchedAt: data.fetchedAt || new Date().toISOString(),
          source: data.source || 'live-hn'
        };
      }
      // Direct Algolia response shape
      var hits = (data && data.hits) || [];
      var stories = hits
        .filter(function (h) {
          return h && h.title;
        })
        .sort(function (a, b) {
          return (b.points || 0) - (a.points || 0);
        })
        .slice(0, 8)
        .map(function (h) {
          return {
            title: h.title,
            url: h.url || 'https://news.ycombinator.com/item?id=' + h.objectID,
            points: h.points || 0,
            comments: h.num_comments || 0,
            author: h.author || 'unknown',
            createdAt: h.created_at || new Date().toISOString()
          };
        });

      return {
        topics: aggregateLiveTrends(hits),
        stories: stories,
        fetchedAt: new Date().toISOString(),
        source: 'live-hn'
      };
    });
  }

  // Build a compact workspace snapshot so the real AI model can reference ASTRA-TRIO data accurately
  function buildWorkspaceContext() {
    var s = store.get();
    var trendList =
      s.trendDataSource === 'live-hn' && s.liveTrendsCache && Array.isArray(s.liveTrendsCache.topics)
        ? s.liveTrendsCache.topics
        : s.trendsDemo[s.trendTimeframe] || [];

    return {
      interests: s.interests.slice(0, 15),
      trendDataSource: s.trendDataSource,
      trendTimeframe: s.trendTimeframe,
      unreadCount: store.getUnreadCount(),
      news: s.news.slice(0, 8).map(function (n) {
        return {
          title: n.title,
          category: n.category,
          sourceName: n.sourceName,
          tldr: n.aiSummary ? n.aiSummary.tldr : n.excerpt,
          saved: s.bookmarks.indexOf(n.id) !== -1,
          isDemo: Boolean(n.isDemo)
        };
      }),
      trends: trendList.slice(0, 6).map(function (t) {
        return {
          topic: t.topic,
          category: t.category,
          momentum: t.momentum,
          changePct: t.changePct
        };
      }),
      updates: s.updates.slice(0, 5).map(function (u) {
        return {
          type: u.type,
          title: u.title,
          sourceName: u.sourceName,
          unread: s.readUpdates.indexOf(u.id) === -1
        };
      })
    };
  }

  // Send real conversation history + workspace context to Express backend -> AI provider.
  // Never returns hardcoded fake AI answers disguised as real responses.
  function askAssistant(messages) {
    var history = Array.isArray(messages)
      ? messages
          .filter(function (m) {
            return m && (m.role === 'user' || m.role === 'ai' || m.role === 'assistant') && !m.isError && m.sourceMode !== 'system';
          })
          .slice(-20)
          .map(function (m) {
            return {
              role: m.role === 'user' ? 'user' : 'assistant',
              content: String(m.text || m.content || '')
            };
          })
      : [];

    if (!canTryRelativeApi()) {
      return Promise.resolve({
        ok: false,
        code: 'BACKEND_OFFLINE',
        error: 'Live AI requires the Node.js + Express backend server (not file:// mode).',
        hint: 'Install Node.js v18+, run `cd backend && npm install && npm start` with AI_PROVIDER_API_KEY in backend/.env, then open http://localhost:3000.'
      });
    }

    return fetchWithTimeout(
      CONFIG.apiBaseUrl + '/assistant',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: history,
          context: buildWorkspaceContext()
        })
      },
      65000
    )
      .then(function (res) {
        return res
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            if (!res.ok) {
              return {
                ok: false,
                status: res.status,
                code: data.error || 'AI_ERROR',
                error: data.message || 'AI service returned HTTP ' + res.status + '.',
                hint: data.setupHint || null
              };
            }
            if (!data || !data.reply) {
              return {
                ok: false,
                code: 'AI_EMPTY_RESPONSE',
                error: 'The AI service returned an empty reply.',
                hint: 'Try rephrasing your question and sending again.'
              };
            }
            var s = store.get();
            s.backendConnected = true;
            s.aiConfigured = true;
            s.aiProvider = data.provider || s.aiProvider;
            s.aiModel = data.model || s.aiModel;
            return {
              ok: true,
              text: data.reply,
              sourceMode: 'ai-live',
              provider: data.provider || null,
              model: data.model || null,
              disclaimer: data.disclaimer || 'AI-generated response. Verify key facts against primary sources.'
            };
          });
      })
      .catch(function (err) {
        var isTimeout = err && err.name === 'AbortError';
        return {
          ok: false,
          code: isTimeout ? 'AI_TIMEOUT' : 'BACKEND_OFFLINE',
          error: isTimeout
            ? 'The AI request timed out. Please try again.'
            : 'Could not reach the ASTRA-TRIO backend (/api/assistant).',
          hint: isTimeout
            ? 'Check your network connection or try a shorter question.'
            : 'Make sure the Express server is running (`cd backend && npm start`) at http://localhost:3000.'
        };
      });
  }

  function submitFeedback(entry) {
    if (store.get().backendConnected) {
      return fetchWithTimeout(
        CONFIG.apiBaseUrl + '/feedback',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(entry)
        },
        4000
      )
        .then(function (res) {
          return res.ok;
        })
        .catch(function () {
          return false;
        });
    }
    return Promise.resolve(false);
  }

  window.AstraTrio.api = {
    probeBackend: probeBackend,
    getNews: getNews,
    getUpdates: getUpdates,
    fetchLiveHackerNewsTrends: fetchLiveHackerNewsTrends,
    askAssistant: askAssistant,
    submitFeedback: submitFeedback
  };
})();
