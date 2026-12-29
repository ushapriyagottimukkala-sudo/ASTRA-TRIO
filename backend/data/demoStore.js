/* ============================================================================
   Server-Side Demo Dataset Mirror
   Clearly marked as demo records until live API keys are added in backend/.env.
   ============================================================================ */

const now = Date.now();
const hoursAgo = (h) => new Date(now - h * 3600 * 1000).toISOString();

module.exports = {
  news: [
    {
      id: 'news-01',
      title: 'Compact Reasoning Models Reshape On-Device Developer Workflows',
      category: 'AI & ML',
      sourceName: 'Hugging Face Blog',
      sourceUrl: 'https://huggingface.co/blog',
      publishedAt: hoursAgo(1),
      readTime: '4 min read',
      popularity: 96,
      tags: ['AI & ML', 'Open Source', 'Developer Tools', 'Edge AI'],
      excerpt:
        'Smaller quantized models are paired with local toolchains so engineers can summarize docs and triage bugs with lower latency.',
      aiSummary: {
        tldr: 'Lightweight local models are moving into practical everyday developer workflows when paired with structured retrieval.',
        bullets: [
          'Quantization cuts memory usage while preserving strong summary quality.',
          'Hybrid workflows keep sensitive files local and escalate complex queries server-side.',
          'Transparent evaluations matter more than raw parameter count.'
        ]
      },
      isDemo: true
    },
    {
      id: 'news-02',
      title: 'Designing Trustworthy AI Citations for High-Stakes Reading',
      category: 'Technology',
      sourceName: 'MIT Technology Review',
      sourceUrl: 'https://www.technologyreview.com/',
      publishedAt: hoursAgo(3),
      readTime: '5 min read',
      popularity: 92,
      tags: ['Technology', 'AI Safety', 'Productivity', 'UI/UX'],
      excerpt:
        'Modern information platforms pair concise summaries with direct source links, timestamps, and explicit demo/live labels.',
      aiSummary: {
        tldr: 'Clear attribution and freshness metadata build reader trust rapidly.',
        bullets: [
          'Timestamps prevent confusion between evergreen notes and breaking news.',
          'Explicit data-mode badges distinguish live API feeds from demo records.',
          'Quick feedback loops surface weak summaries fast.'
        ]
      },
      isDemo: true
    },
    {
      id: 'news-03',
      title: 'Enterprise Teams Standardize AI API Proxies to Protect Secrets',
      category: 'Business',
      sourceName: 'Ars Technica',
      sourceUrl: 'https://arstechnica.com/',
      publishedAt: hoursAgo(7),
      readTime: '4 min read',
      popularity: 88,
      tags: ['Business', 'Security', 'Backend', 'Developer Tools'],
      excerpt:
        'Routing third-party AI and news requests through server-side Express gateways keeps credentials out of browser bundles.',
      aiSummary: {
        tldr: 'Server-side API proxies with rate limiting are the baseline for secure AI apps.',
        bullets: [
          'Frontend clients only talk to relative /api endpoints.',
          'Server caching lowers redundant upstream API usage.',
          'Graceful fallbacks protect UX during provider outages.'
        ]
      },
      isDemo: true
    }
  ],
  updates: [
    {
      id: 'upd-01',
      type: 'breaking',
      category: 'AI & ML',
      title: 'Express API Active: Server Proxy Ready',
      summary: 'ASTRA-TRIO backend is running and ready for NEWS_API_KEY / AI_PROVIDER_API_KEY in backend/.env.',
      sourceName: 'Node.js Blog',
      sourceUrl: 'https://nodejs.org/en/blog',
      timestamp: hoursAgo(0.2),
      isDemo: true
    },
    {
      id: 'upd-02',
      type: 'research',
      category: 'Science',
      title: 'Research Watch: Open Climate Surrogate Benchmarks',
      summary: 'Sample update served from backend/data/demoStore.js until a live news feed is configured.',
      sourceName: 'Nature',
      sourceUrl: 'https://www.nature.com/',
      timestamp: hoursAgo(2),
      isDemo: true
    }
  ]
};
