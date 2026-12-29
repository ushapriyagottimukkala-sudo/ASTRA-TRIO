/* ============================================================================
   ASTRA-TRIO Centralized State Store + localStorage Persistence
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  var CONFIG = window.AstraTrio.CONFIG;
  var DEMO = window.AstraTrio.DEMO_DATA;
  var KEYS = CONFIG.storageKeys;

  function loadJson(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or disabled */
    }
  }

  var initialChat = loadJson(KEYS.chatHistory, null);
  if (!Array.isArray(initialChat) || initialChat.length === 0) {
    initialChat = [
      {
        id: 'msg-welcome',
        role: 'ai',
        text:
          'Welcome to ASTRA-TRIO. Connect your Node.js + Express backend with an AI provider key (Gemini, OpenAI, or OpenAI-compatible/Ollama) in backend/.env to start a live conversation with full memory and workspace awareness.',
        timestamp: new Date().toISOString(),
        sourceMode: 'system'
      }
    ];
  }

  var state = {
    theme: document.documentElement.getAttribute('data-theme') || 'light',
    route: 'overview',
    searchQuery: '',
    sidebarCollapsed: Boolean(loadJson(KEYS.sidebarCollapsed, false)),

    // Data source & AI provider status
    backendConnected: false,
    aiConfigured: false,
    aiProvider: null,
    aiModel: null,
    trendDataSource: 'demo', // 'demo' | 'live-hn'
    trendTimeframe: '24h', // '24h' | '7d' | '30d'
    trendError: null,
    liveTrendsCache: null,

    // Active datasets (initially hydrated from clearly labeled demo data)
    news: DEMO.news.slice(),
    updates: DEMO.updates.slice(),
    trendsDemo: DEMO.trends,

    // Feature-local filters
    newsCategory: 'All',
    newsSort: 'latest', // 'latest' | 'popular' | 'saved'
    expandedSummaries: {},

    updatesType: 'all', // 'all' | 'breaking' | 'research' | 'update' | 'policy'
    demoPulseEnabled: false,

    feedTab: 'recommended', // 'recommended' | 'saved'

    // Persisted user preferences
    bookmarks: loadJson(KEYS.bookmarks, ['news-01', 'news-03']),
    interests: loadJson(KEYS.interests, CONFIG.defaultInterests.slice()),
    readUpdates: loadJson(KEYS.readUpdates, ['upd-05', 'upd-06']),
    feedbackLog: loadJson(KEYS.feedback, []),
    itemRatings: loadJson(KEYS.itemRatings, {}),
    feedPrefs: loadJson(KEYS.feedPrefs, { showMatchReason: true, minScore: 0 }),
    chatHistory: initialChat,

    // Subscribers
    listeners: []
  };

  function emit(reason) {
    state.listeners.forEach(function (fn) {
      try {
        fn(state, reason);
      } catch (e) {
        console.error('State listener error:', e);
      }
    });
  }

  var store = {
    get: function () {
      return state;
    },

    subscribe: function (fn) {
      state.listeners.push(fn);
      return function () {
        state.listeners = state.listeners.filter(function (item) {
          return item !== fn;
        });
      };
    },

    emit: emit,

    setTheme: function (theme) {
      state.theme = theme === 'dark' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', state.theme);
      try {
        localStorage.setItem(KEYS.theme, state.theme);
      } catch (e) {
        /* ignore */
      }
      emit('theme');
    },

    toggleTheme: function () {
      this.setTheme(state.theme === 'dark' ? 'light' : 'dark');
    },

    toggleBookmark: function (newsId) {
      var idx = state.bookmarks.indexOf(newsId);
      var added = false;
      if (idx === -1) {
        state.bookmarks.push(newsId);
        added = true;
      } else {
        state.bookmarks.splice(idx, 1);
      }
      saveJson(KEYS.bookmarks, state.bookmarks);
      emit('bookmarks');
      return added;
    },

    isBookmarked: function (newsId) {
      return state.bookmarks.indexOf(newsId) !== -1;
    },

    toggleInterest: function (topic) {
      var idx = state.interests.indexOf(topic);
      if (idx === -1) {
        state.interests.push(topic);
      } else {
        state.interests.splice(idx, 1);
      }
      saveJson(KEYS.interests, state.interests);
      emit('interests');
    },

    resetInterests: function () {
      state.interests = CONFIG.defaultInterests.slice();
      saveJson(KEYS.interests, state.interests);
      emit('interests');
    },

    clearInterests: function () {
      state.interests = [];
      saveJson(KEYS.interests, state.interests);
      emit('interests');
    },

    setFeedPref: function (key, value) {
      state.feedPrefs[key] = value;
      saveJson(KEYS.feedPrefs, state.feedPrefs);
      emit('feedPrefs');
    },

    markUpdateRead: function (id) {
      if (state.readUpdates.indexOf(id) === -1) {
        state.readUpdates.push(id);
        saveJson(KEYS.readUpdates, state.readUpdates);
        emit('updates');
      }
    },

    markAllUpdatesRead: function () {
      state.readUpdates = state.updates.map(function (u) {
        return u.id;
      });
      saveJson(KEYS.readUpdates, state.readUpdates);
      emit('updates');
    },

    getUnreadCount: function () {
      return state.updates.filter(function (u) {
        return state.readUpdates.indexOf(u.id) === -1;
      }).length;
    },

    rateItem: function (itemId, rating) {
      if (state.itemRatings[itemId] === rating) {
        delete state.itemRatings[itemId];
      } else {
        state.itemRatings[itemId] = rating;
      }
      saveJson(KEYS.itemRatings, state.itemRatings);
      emit('ratings');
      return state.itemRatings[itemId] || null;
    },

    addFeedback: function (entry) {
      state.feedbackLog.unshift(entry);
      saveJson(KEYS.feedback, state.feedbackLog.slice(0, 50));
      emit('feedback');
    },

    pushChatMessage: function (message) {
      state.chatHistory.push(message);
      if (state.chatHistory.length > 60) {
        state.chatHistory = state.chatHistory.slice(-60);
      }
      saveJson(KEYS.chatHistory, state.chatHistory);
      emit('chat');
    },

    setSidebarCollapsed: function (collapsed) {
      state.sidebarCollapsed = Boolean(collapsed);
      saveJson(KEYS.sidebarCollapsed, state.sidebarCollapsed);
      emit('sidebar');
    },

    clearChat: function () {
      state.chatHistory = [
        {
          id: 'msg-welcome-' + Date.now(),
          role: 'ai',
          text: state.aiConfigured
            ? 'Conversation cleared. Ask me anything about technology, news, trends, or your workspace.'
            : 'Conversation cleared. Connect the Express backend with an AI provider API key in backend/.env for live responses.',
          timestamp: new Date().toISOString(),
          sourceMode: 'system'
        }
      ];
      saveJson(KEYS.chatHistory, state.chatHistory);
      emit('chat');
    }
  };

  window.AstraTrio.store = store;
})();
