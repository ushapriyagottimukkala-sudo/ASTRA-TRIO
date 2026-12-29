/* ============================================================================
   Trends Service (Keyless Public Hacker News Algolia Integration + Cache)
   ============================================================================ */

const cache = new Map();
const CACHE_TTL_MS = 5 * 60 * 1000;

const BUCKETS = [
  { id: 'hn-llm', topic: 'LLMs & Reasoning', category: 'AI & ML', keywords: ['llm', 'gpt', 'claude', 'gemini', 'model', 'reasoning', 'ai'] },
  { id: 'hn-agents', topic: 'AI Agents & Coding', category: 'AI & ML', keywords: ['agent', 'copilot', 'coding', 'workflow', 'mcp', 'autonomous'] },
  { id: 'hn-local', topic: 'Local / Open Weights', category: 'Technology', keywords: ['local', 'llama', 'ollama', 'open source', 'quantiz', 'weights'] },
  { id: 'hn-sec', topic: 'Security & Privacy', category: 'Business', keywords: ['security', 'privacy', 'auth', 'encrypt', 'vuln', 'api'] },
  { id: 'hn-sci', topic: 'Science & Chips', category: 'Science', keywords: ['gpu', 'chip', 'cuda', 'nvidia', 'research', 'paper', 'quantum'] },
  { id: 'hn-web', topic: 'Web & Dev Tooling', category: 'Technology', keywords: ['web', 'browser', 'node', 'javascript', 'css', 'rust', 'linux'] }
];

function aggregateTopics(hits) {
  const stats = BUCKETS.map((b) => ({
    ...b,
    mentions: 0,
    points: 0,
    matchedTitles: []
  }));

  for (const hit of hits) {
    const title = String(hit.title || '').toLowerCase();
    const pts = Number(hit.points) || 0;
    for (const bucket of stats) {
      if (bucket.keywords.some((kw) => title.includes(kw))) {
        bucket.mentions += 1;
        bucket.points += pts;
        if (bucket.matchedTitles.length < 2) bucket.matchedTitles.push(hit.title);
      }
    }
  }

  const maxScore = Math.max(1, ...stats.map((s) => s.points + s.mentions * 25));

  return stats
    .filter((s) => s.mentions > 0)
    .sort((a, b) => b.points + b.mentions * 25 - (a.points + a.mentions * 25))
    .map((s) => {
      const score = s.points + s.mentions * 25;
      const momentum = Math.max(18, Math.min(100, Math.round((score / maxScore) * 100)));
      return {
        id: s.id,
        topic: s.topic,
        category: s.category,
        momentum,
        changePct: `${s.points} pts`,
        mentions: s.mentions,
        sentiment: 'Live HN',
        sourceName: 'Hacker News',
        sourceUrl: 'https://news.ycombinator.com/',
        spark: [
          Math.max(10, momentum - 26),
          Math.max(12, momentum - 19),
          Math.max(14, momentum - 13),
          Math.max(18, momentum - 8),
          Math.max(20, momentum - 4),
          momentum
        ],
        summary: `Derived from live Hacker News stories including: "${s.matchedTitles.join('" and "')}".`,
        relatedTags: [s.category, 'Live Public Data'],
        isLive: true
      };
    });
}

async function fetchLiveTrends(timeframe = '24h') {
  const cached = cache.get(timeframe);
  if (cached && Date.now() - cached.savedAt < CACHE_TTL_MS) {
    return cached.payload;
  }

  const secondsMap = { '24h': 86400, '7d': 86400 * 7, '30d': 86400 * 30 };
  const since = Math.floor(Date.now() / 1000) - (secondsMap[timeframe] || 86400);
  const url = `https://hn.algolia.com/api/v1/search?query=AI&tags=story&hitsPerPage=40&numericFilters=created_at_i>${since}`;

  const response = await fetch(url);
  if (!response.ok) {
    const err = new Error(`Hacker News API responded with status ${response.status}`);
    err.statusCode = 502;
    throw err;
  }

  const data = await response.json();
  const hits = Array.isArray(data.hits) ? data.hits : [];
  const stories = hits
    .filter((h) => h && h.title)
    .sort((a, b) => (b.points || 0) - (a.points || 0))
    .slice(0, 8)
    .map((h) => ({
      title: h.title,
      url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
      points: h.points || 0,
      comments: h.num_comments || 0,
      author: h.author || 'unknown',
      createdAt: h.created_at || new Date().toISOString()
    }));

  const payload = {
    source: 'live-hn',
    timeframe,
    fetchedAt: new Date().toISOString(),
    topics: aggregateTopics(hits),
    stories
  };

  cache.set(timeframe, { savedAt: Date.now(), payload });
  return payload;
}

module.exports = { fetchLiveTrends };
