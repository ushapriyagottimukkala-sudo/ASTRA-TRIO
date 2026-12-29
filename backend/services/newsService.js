/* ============================================================================
   News Service
   Swap in a real provider (e.g., NewsAPI, GNews, RSS) using env.newsApiKey.
   Never expose NEWS_API_KEY to the browser.
   ============================================================================ */

const env = require('../config/env');
const demoStore = require('../data/demoStore');

async function fetchNews({ category } = {}) {
  // Hook for live provider integration when NEWS_API_KEY is configured in backend/.env
  if (env.newsApiKey) {
    // Example (keep commented until you select your preferred news provider):
    // const url = `https://newsapi.org/v2/top-headlines?category=technology&apiKey=${env.newsApiKey}`;
    // const res = await fetch(url);
    // const json = await res.json();
    // return { source: 'live-news-api', items: normalize(json.articles) };
  }

  let items = demoStore.news.slice();
  if (category && category !== 'All') {
    items = items.filter((item) => item.category.toLowerCase() === category.toLowerCase());
  }

  return {
    source: 'backend-demo',
    disclaimer: 'Demo records served by Express. Add NEWS_API_KEY in backend/.env to connect a live feed.',
    items
  };
}

module.exports = { fetchNews };
