/* ============================================================================
   ASTRA-TRIO Curated Demo Dataset
   ----------------------------------------------------------------------------
   IMPORTANT: All records in this file are clearly labeled SAMPLE / DEMO data
   created solely to demonstrate platform workflows without live API keys.
   External source links point to real, stable publisher news/research hubs.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};

  var now = Date.now();
  function minutesAgo(mins) {
    return new Date(now - mins * 60 * 1000).toISOString();
  }
  function hoursAgo(hrs) {
    return new Date(now - hrs * 60 * 60 * 1000).toISOString();
  }

  window.AstraTrio.DEMO_DATA = {
    meta: {
      datasetType: 'demo',
      label: 'Curated Demo Dataset',
      disclaimer:
        'These articles, trend series, and updates are illustrative sample records for previewing ASTRA-TRIO. No fabricated live news claims are made.'
    },

    news: [
      {
        id: 'news-01',
        title: 'Compact Reasoning Models Reshape On-Device Developer Workflows',
        category: 'AI & ML',
        sourceName: 'Hugging Face Blog',
        sourceUrl: 'https://huggingface.co/blog',
        publishedAt: minutesAgo(38),
        readTime: '4 min read',
        popularity: 96,
        tags: ['AI & ML', 'Open Source', 'Developer Tools', 'Edge AI'],
        excerpt:
          'Smaller quantized models are increasingly paired with local toolchains so engineers can summarize docs, triage bugs, and draft tests with lower latency and stronger privacy.',
        aiSummary: {
          tldr: 'Lightweight local models are moving from research demos into practical everyday developer helpers when paired with structured retrieval.',
          bullets: [
            'Quantization techniques cut memory footprints while preserving strong code and summary accuracy.',
            'Hybrid workflows keep sensitive source files on-device and reserve cloud APIs for harder synthesis tasks.',
            'Teams prioritize transparent evaluation benchmarks over raw parameter counts.'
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
        publishedAt: hoursAgo(2),
        readTime: '5 min read',
        popularity: 92,
        tags: ['Technology', 'AI Safety', 'Productivity', 'UI/UX'],
        excerpt:
          'Modern information platforms are pairing concise summaries with direct source links, freshness timestamps, and clear uncertainty labels so readers can verify claims quickly.',
        aiSummary: {
          tldr: 'Users trust AI digests more when every claim links back to a verifiable source and clearly marks demo versus live data.',
          bullets: [
            'Inline timestamps reduce confusion between evergreen explainers and breaking announcements.',
            'Explicit confidence and data-mode pills prevent over-reliance on automated summaries.',
            'One-click feedback loops help platforms catch weak or outdated summaries rapidly.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-03',
        title: 'Multimodal Assistants Blend Speech, Vision, and Structured Search',
        category: 'AI & ML',
        sourceName: 'Google DeepMind Blog',
        sourceUrl: 'https://deepmind.google/discover/blog/',
        publishedAt: hoursAgo(4),
        readTime: '6 min read',
        popularity: 94,
        tags: ['AI & ML', 'Voice AI', 'Multimodal', 'Productivity'],
        excerpt:
          'Voice-first interfaces are gaining reliable text fallbacks, interruptible playback, and context-aware follow-up queries for hands-free research briefings.',
        aiSummary: {
          tldr: 'Voice assistants work best as flexible companions that combine spoken answers with scannable text cards and links.',
          bullets: [
            'Browser Web Speech APIs enable fast prototyping with graceful fallback when microphones are unavailable.',
            'Short spoken responses paired with richer written details respect listener attention spans.',
            'Auto-speak toggles and stop controls keep voice interfaces comfortable in quiet workspaces.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-04',
        title: 'Open Research Preprints Accelerate Cross-Domain Climate Modeling',
        category: 'Science',
        sourceName: 'Nature',
        sourceUrl: 'https://www.nature.com/',
        publishedAt: hoursAgo(6),
        readTime: '7 min read',
        popularity: 85,
        tags: ['Science', 'Climate Tech', 'AI & ML', 'Research'],
        excerpt:
          'Machine-learning surrogate models are helping researchers explore regional weather scenarios faster while retaining traditional physics simulations for validation.',
        aiSummary: {
          tldr: 'AI accelerators complement—rather than replace—peer-reviewed physics simulations in climate science.',
          bullets: [
            'Hybrid forecasting cuts compute cost during early ensemble exploration.',
            'Open datasets and reproducible notebooks improve peer scrutiny across institutions.',
            'Regional resolution gains help local planners evaluate heat and flood risk.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-05',
        title: 'Enterprise Teams Standardize AI API Proxies to Protect Secrets',
        category: 'Business',
        sourceName: 'Ars Technica',
        sourceUrl: 'https://arstechnica.com/',
        publishedAt: hoursAgo(9),
        readTime: '4 min read',
        popularity: 88,
        tags: ['Business', 'Security', 'Backend', 'Developer Tools'],
        excerpt:
          'Organizations moving prototypes to production route all model and news API requests through server-side gateways with rate limits, audit logs, and key rotation.',
        aiSummary: {
          tldr: 'Keeping API keys strictly on the backend is now the baseline architecture for safe web apps.',
          bullets: [
            'Frontend clients communicate only with relative /api endpoints using environment-managed credentials.',
            'Server caching reduces duplicate third-party API spend and smooths traffic spikes.',
            'Graceful error responses let the UI keep functioning with fallback states during outages.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-06',
        title: 'Web Standards Emphasize Accessible Motion and High-Contrast Themes',
        category: 'Technology',
        sourceName: 'W3C News',
        sourceUrl: 'https://www.w3.org/news/',
        publishedAt: hoursAgo(13),
        readTime: '3 min read',
        popularity: 79,
        tags: ['Technology', 'UI/UX', 'Accessibility', 'Web Dev'],
        excerpt:
          'Design systems built on semantic CSS tokens make light/dark theme switching, keyboard focus visibility, and reduced-motion preferences straightforward to maintain.',
        aiSummary: {
          tldr: 'Token-driven themes improve visual polish and accessibility simultaneously.',
          bullets: [
            'CSS custom properties let entire dashboards flip polarity with a single data-theme attribute.',
            'Respecting prefers-reduced-motion protects comfort without removing UI clarity.',
            'Strong contrast ratios ensure readability across bright outdoor and dim studio environments.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-07',
        title: 'Structured ArXiv Digests Help Students Keep Up With Weekly Papers',
        category: 'Science',
        sourceName: 'arXiv',
        sourceUrl: 'https://arxiv.org/',
        publishedAt: hoursAgo(18),
        readTime: '5 min read',
        popularity: 83,
        tags: ['Science', 'Research', 'Productivity', 'Open Source'],
        excerpt:
          'Topic-based filtering combined with concise three-bullet takeaways helps learners screen dozens of new technical papers in minutes.',
        aiSummary: {
          tldr: 'Focused interest filters turn overwhelming preprint streams into approachable study lists.',
          bullets: [
            'Interest tags let readers prioritize methods and domains relevant to current coursework.',
            'Bookmarking creates a lightweight reading queue without extra browser tab clutter.',
            'Direct source links encourage verifying formulas and limitations in the original paper.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-08',
        title: 'Node.js Ecosystem Highlights Performance and Built-In Tooling',
        category: 'Technology',
        sourceName: 'Node.js Blog',
        sourceUrl: 'https://nodejs.org/en/blog',
        publishedAt: hoursAgo(22),
        readTime: '4 min read',
        popularity: 86,
        tags: ['Technology', 'Backend', 'Open Source', 'Web Dev'],
        excerpt:
          'Modern Node.js releases simplify lightweight Express API servers with built-in fetch, environment helpers, and improved diagnostic reporting.',
        aiSummary: {
          tldr: 'Clean Node.js + Express architectures remain an approachable, scalable foundation for full-stack JavaScript apps.',
          bullets: [
            'Separating routes, controllers, and services makes swapping demo data for live APIs effortless.',
            'Built-in fetch removes unnecessary HTTP client boilerplate on newer runtimes.',
            'Health check endpoints simplify monitoring and local setup debugging.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-09',
        title: 'Global Policy Discussions Focus on Practical AI Transparency Labels',
        category: 'World',
        sourceName: 'OpenAI News',
        sourceUrl: 'https://openai.com/news/',
        publishedAt: hoursAgo(27),
        readTime: '5 min read',
        popularity: 90,
        tags: ['World', 'AI Safety', 'Policy', 'Business'],
        excerpt:
          'Regulators and industry groups continue debating lightweight disclosure standards that distinguish synthetic summaries, human reporting, and live data feeds.',
        aiSummary: {
          tldr: 'Clear labeling is emerging as a practical bridge between innovation and public accountability.',
          bullets: [
            'Consistent badges help everyday readers tell what is generated versus sourced directly.',
            'Provenance metadata works best when surfaced cleanly rather than buried in fine print.',
            'Cross-border coordination aims to avoid fragmented reporting rules for small builders.'
          ]
        },
        isDemo: true
      },
      {
        id: 'news-10',
        title: 'Calm Productivity Tools Replace Noisy Feeds With Scheduled Briefings',
        category: 'Productivity',
        sourceName: 'MDN Web Docs',
        sourceUrl: 'https://developer.mozilla.org/',
        publishedAt: hoursAgo(34),
        readTime: '4 min read',
        popularity: 81,
        tags: ['Productivity', 'UI/UX', 'Web Dev', 'Voice AI'],
        excerpt:
          'Readers are moving away from endless algorithmic scrolling in favor of curated daily digests, explicit interest tuning, and fast keyboard navigation.',
        aiSummary: {
          tldr: 'Intentional feeds respect user focus while still surfacing important breakthroughs promptly.',
          bullets: [
            'Giving users transparent interest controls boosts satisfaction and reduces fatigue.',
            'Unread counters and "Mark all read" actions provide clear closure at the end of a session.',
            'Global keyboard search shortcuts save time during rapid research sweeps.'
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
        title: 'Sample Digest: Edge Inference Toolkit Spotlight Updated',
        summary: 'Demonstrates a high-priority Breaking alert card with unread tracking, category tag, and publisher link.',
        sourceName: 'Hugging Face Blog',
        sourceUrl: 'https://huggingface.co/blog',
        timestamp: minutesAgo(14),
        isDemo: true
      },
      {
        id: 'upd-02',
        type: 'research',
        category: 'Science',
        title: 'Research Watch: Open Climate Surrogate Benchmarks',
        summary: 'Sample briefing highlighting hybrid AI + physics modeling notes from open research hubs.',
        sourceName: 'Nature',
        sourceUrl: 'https://www.nature.com/',
        timestamp: minutesAgo(52),
        isDemo: true
      },
      {
        id: 'upd-03',
        type: 'update',
        category: 'Technology',
        title: 'Platform Tip: Context-Aware AI Text Assistant Ready',
        summary: 'Connect your provider key in backend/.env to ask follow-up questions with workspace awareness in AI Assistant.',
        sourceName: 'MDN Web Docs',
        sourceUrl: 'https://developer.mozilla.org/',
        timestamp: hoursAgo(2),
        isDemo: true
      },
      {
        id: 'upd-04',
        type: 'policy',
        category: 'World',
        title: 'Policy Brief: Transparency Labeling Principles Recap',
        summary: 'Illustrative update summarizing why data-source badges and explicit timestamps matter for AI feeds.',
        sourceName: 'W3C News',
        sourceUrl: 'https://www.w3.org/news/',
        timestamp: hoursAgo(5),
        isDemo: true
      },
      {
        id: 'upd-05',
        type: 'update',
        category: 'Business',
        title: 'Architecture Note: Backend Secret Isolation Template Added',
        summary: 'The included Node.js + Express scaffold routes third-party calls server-side via environment variables.',
        sourceName: 'Node.js Blog',
        sourceUrl: 'https://nodejs.org/en/blog',
        timestamp: hoursAgo(8),
        isDemo: true
      },
      {
        id: 'upd-06',
        type: 'research',
        category: 'AI & ML',
        title: 'Weekly Paper Queue: Retrieval-Grounded Summaries',
        summary: 'Demo entry showing how grounded citations reduce hallucinated claims in summary cards.',
        sourceName: 'arXiv',
        sourceUrl: 'https://arxiv.org/',
        timestamp: hoursAgo(15),
        isDemo: true
      }
    ],

    // Demo trend series keyed by timeframe. Clearly flagged as demo data.
    // Users can switch to "Live Public Data (Hacker News)" inside the Trend Tracker.
    trends: {
      '24h': [
        {
          id: 'tr-agents',
          topic: 'Agentic Workflows',
          category: 'AI & ML',
          momentum: 92,
          changePct: '+24%',
          mentions: 410,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://news.ycombinator.com/',
          spark: [38, 44, 49, 55, 62, 74, 86, 92],
          summary: 'Sample topic tracking developer interest in structured multi-step AI tools with human review checkpoints.',
          relatedTags: ['Developer Tools', 'AI & ML', 'Productivity']
        },
        {
          id: 'tr-edge',
          topic: 'Local / Edge AI Models',
          category: 'Technology',
          momentum: 84,
          changePct: '+18%',
          mentions: 325,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://huggingface.co/blog',
          spark: [42, 46, 51, 58, 63, 69, 77, 84],
          summary: 'Sample topic highlighting privacy-friendly quantized models running directly on laptops and mobile chips.',
          relatedTags: ['Edge AI', 'Open Source', 'Security']
        },
        {
          id: 'tr-voice',
          topic: 'Voice-First Interfaces',
          category: 'AI & ML',
          momentum: 76,
          changePct: '+15%',
          mentions: 248,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://developer.mozilla.org/',
          spark: [34, 40, 45, 48, 56, 62, 70, 76],
          summary: 'Sample topic tracking conversational audio assistants paired with clean visual text fallbacks.',
          relatedTags: ['Voice AI', 'UI/UX', 'Multimodal']
        },
        {
          id: 'tr-trust',
          topic: 'Source Transparency Labels',
          category: 'World',
          momentum: 71,
          changePct: '+12%',
          mentions: 204,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.technologyreview.com/',
          spark: [40, 41, 48, 52, 57, 61, 66, 71],
          summary: 'Sample topic examining how products clearly separate demo data, live sources, and AI-assisted summaries.',
          relatedTags: ['AI Safety', 'Policy', 'UI/UX']
        },
        {
          id: 'tr-climate',
          topic: 'Hybrid Climate Modeling',
          category: 'Science',
          momentum: 64,
          changePct: '+9%',
          mentions: 162,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.nature.com/',
          spark: [35, 39, 43, 45, 50, 54, 59, 64],
          summary: 'Sample topic following physics-guided machine learning tools used in environmental forecasting.',
          relatedTags: ['Climate Tech', 'Research', 'Science']
        },
        {
          id: 'tr-security',
          topic: 'Backend API Gateways',
          category: 'Business',
          momentum: 59,
          changePct: '+7%',
          mentions: 138,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://nodejs.org/en/blog',
          spark: [39, 42, 44, 47, 50, 53, 56, 59],
          summary: 'Sample topic covering rate limiting, caching, and secret isolation for AI-powered web services.',
          relatedTags: ['Backend', 'Security', 'Business']
        }
      ],
      '7d': [
        {
          id: 'tr-agents',
          topic: 'Agentic Workflows',
          category: 'AI & ML',
          momentum: 88,
          changePct: '+31%',
          mentions: 1840,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://news.ycombinator.com/',
          spark: [28, 36, 44, 52, 65, 76, 82, 88],
          summary: 'Seven-day sample momentum showing steady builder interest in tool-using assistant patterns.',
          relatedTags: ['Developer Tools', 'AI & ML', 'Productivity']
        },
        {
          id: 'tr-edge',
          topic: 'Local / Edge AI Models',
          category: 'Technology',
          momentum: 81,
          changePct: '+22%',
          mentions: 1520,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://huggingface.co/blog',
          spark: [36, 41, 49, 53, 60, 68, 75, 81],
          summary: 'Seven-day sample curve reflecting discussions around efficient quantization and local privacy.',
          relatedTags: ['Edge AI', 'Open Source', 'Security']
        },
        {
          id: 'tr-trust',
          topic: 'Source Transparency Labels',
          category: 'World',
          momentum: 74,
          changePct: '+17%',
          mentions: 1120,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.technologyreview.com/',
          spark: [32, 38, 42, 49, 56, 62, 69, 74],
          summary: 'Seven-day sample focus on verifiable citations and honest data-mode UX in news dashboards.',
          relatedTags: ['AI Safety', 'Policy', 'UI/UX']
        },
        {
          id: 'tr-voice',
          topic: 'Voice-First Interfaces',
          category: 'AI & ML',
          momentum: 69,
          changePct: '+14%',
          mentions: 980,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://developer.mozilla.org/',
          spark: [30, 34, 41, 46, 51, 58, 63, 69],
          summary: 'Seven-day sample track of accessible speech-to-text and spoken briefing experiences.',
          relatedTags: ['Voice AI', 'UI/UX', 'Multimodal']
        },
        {
          id: 'tr-climate',
          topic: 'Hybrid Climate Modeling',
          category: 'Science',
          momentum: 61,
          changePct: '+11%',
          mentions: 760,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.nature.com/',
          spark: [34, 36, 40, 44, 47, 52, 57, 61],
          summary: 'Seven-day sample coverage of open scientific benchmarks and hybrid simulation papers.',
          relatedTags: ['Climate Tech', 'Research', 'Science']
        },
        {
          id: 'tr-security',
          topic: 'Backend API Gateways',
          category: 'Business',
          momentum: 56,
          changePct: '+6%',
          mentions: 640,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://nodejs.org/en/blog',
          spark: [40, 42, 45, 46, 49, 51, 54, 56],
          summary: 'Seven-day sample review of server-side proxy patterns to keep API keys out of browser bundles.',
          relatedTags: ['Backend', 'Security', 'Business']
        }
      ],
      '30d': [
        {
          id: 'tr-edge',
          topic: 'Local / Edge AI Models',
          category: 'Technology',
          momentum: 90,
          changePct: '+42%',
          mentions: 6120,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://huggingface.co/blog',
          spark: [22, 31, 40, 48, 59, 71, 82, 90],
          summary: 'Thirty-day sample trend showing rising adoption of smaller specialized models.',
          relatedTags: ['Edge AI', 'Open Source', 'Security']
        },
        {
          id: 'tr-agents',
          topic: 'Agentic Workflows',
          category: 'AI & ML',
          momentum: 86,
          changePct: '+38%',
          mentions: 5890,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://news.ycombinator.com/',
          spark: [26, 33, 41, 54, 62, 70, 79, 86],
          summary: 'Thirty-day sample momentum across workflow automation and coding assistants.',
          relatedTags: ['Developer Tools', 'AI & ML', 'Productivity']
        },
        {
          id: 'tr-trust',
          topic: 'Source Transparency Labels',
          category: 'World',
          momentum: 79,
          changePct: '+29%',
          mentions: 4310,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.technologyreview.com/',
          spark: [25, 31, 39, 45, 53, 61, 70, 79],
          summary: 'Thirty-day sample growth in industry discussions around clear labeling and citations.',
          relatedTags: ['AI Safety', 'Policy', 'UI/UX']
        },
        {
          id: 'tr-voice',
          topic: 'Voice-First Interfaces',
          category: 'AI & ML',
          momentum: 72,
          changePct: '+21%',
          mentions: 3680,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://developer.mozilla.org/',
          spark: [28, 32, 38, 44, 52, 59, 65, 72],
          summary: 'Thirty-day sample progression of browser and mobile voice assistant UX.',
          relatedTags: ['Voice AI', 'UI/UX', 'Multimodal']
        },
        {
          id: 'tr-climate',
          topic: 'Hybrid Climate Modeling',
          category: 'Science',
          momentum: 66,
          changePct: '+16%',
          mentions: 2940,
          sentiment: 'Positive',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://www.nature.com/',
          spark: [29, 34, 38, 43, 49, 55, 61, 66],
          summary: 'Thirty-day sample interest in open climate datasets and simulation speedups.',
          relatedTags: ['Climate Tech', 'Research', 'Science']
        },
        {
          id: 'tr-security',
          topic: 'Backend API Gateways',
          category: 'Business',
          momentum: 62,
          changePct: '+13%',
          mentions: 2450,
          sentiment: 'Neutral',
          sourceName: 'Demo Sample',
          sourceUrl: 'https://nodejs.org/en/blog',
          spark: [34, 38, 41, 46, 50, 54, 58, 62],
          summary: 'Thirty-day sample focus on secure Express API proxies and rate limiting.',
          relatedTags: ['Backend', 'Security', 'Business']
        }
      ]
    },

    // Extra sample update templates for the optional "Demo Auto-Pulse" simulator
    simulatedUpdatesPool: [
      {
        type: 'update',
        category: 'Productivity',
        title: 'Simulated Pulse: Daily Reading Queue Reminder',
        summary: 'Generated by the optional Demo Auto-Pulse simulator to preview live unread badge updates.',
        sourceName: 'Demo Simulator',
        sourceUrl: 'https://developer.mozilla.org/'
      },
      {
        type: 'research',
        category: 'AI & ML',
        title: 'Simulated Pulse: New Open Benchmark Note',
        summary: 'Illustrative real-time feed event demonstrating how instant updates appear with timestamps.',
        sourceName: 'arXiv',
        sourceUrl: 'https://arxiv.org/'
      },
      {
        type: 'breaking',
        category: 'Technology',
        title: 'Simulated Pulse: Accessibility Token Checklist',
        summary: 'Demo pulse event showing priority badge styling and mark-as-read controls.',
        sourceName: 'W3C News',
        sourceUrl: 'https://www.w3.org/news/'
      }
    ]
  };
})();
