/* ============================================================================
   ASTRA-TRIO Configuration & Constants
   No API keys or secrets belong in frontend files.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};

  window.AstraTrio.CONFIG = {
    appName: 'ASTRA-TRIO',
    tagline: 'Discover. Understand. Stay Ahead.',
    version: '1.0.0',

    // When served through the Express backend (http://localhost:3000),
    // API calls automatically hit /api on the same origin.
    apiBaseUrl: '/api',

    // Public keyless Hacker News Algolia endpoint for opt-in real trend data.
    hnAlgoliaUrl: 'https://hn.algolia.com/api/v1/search',

    storageKeys: {
      theme: 'astra-trio.theme',
      bookmarks: 'astra-trio.bookmarks',
      interests: 'astra-trio.interests',
      readUpdates: 'astra-trio.readUpdates',
      feedback: 'astra-trio.feedback',
      itemRatings: 'astra-trio.itemRatings',
      feedPrefs: 'astra-trio.feedPrefs',
      bannerDismissed: 'astra-trio.bannerDismissed',
      chatHistory: 'astra-trio.chatHistory',
      sidebarCollapsed: 'astra-trio.sidebarCollapsed'
    },

    routes: {
      overview: { title: 'Overview', subtitle: 'Discover. Understand. Stay Ahead.' },
      feed: { title: 'Personalized AI Feed', subtitle: 'Ranked dynamically from your selected interests' },
      news: { title: 'News Genie', subtitle: 'Discover stories with expandable summaries & sources' },
      assistant: { title: 'AI Assistant', subtitle: 'Conversational AI text chat powered by your Express backend' },
      trends: { title: 'AI Trend Tracker', subtitle: 'Emerging topics with demo & live public Hacker News data' },
      updates: { title: 'Instant AI Updates', subtitle: 'Chronological stream with timestamps & source links' }
    },

    categories: ['All', 'AI & ML', 'Technology', 'Science', 'Business', 'World', 'Productivity'],

    interestTopics: [
      'AI & ML',
      'Technology',
      'Science',
      'Business',
      'World',
      'Productivity',
      'Open Source',
      'Edge AI',
      'Developer Tools',
      'UI/UX',
      'AI Safety',
      'Security',
      'Climate Tech',
      'Research',
      'Web Dev',
      'Backend',
      'Policy'
    ],

    defaultInterests: ['AI & ML', 'Technology', 'Developer Tools', 'AI Safety', 'Science'],

    suggestedPrompts: [
      'Give me a quick briefing of the top demo stories',
      'What trends are rising fastest right now?',
      'Show updates related to AI Safety or Policy',
      'How many articles have I saved?',
      'Explain how ASTRA-TRIO protects API keys'
    ]
  };
})();
