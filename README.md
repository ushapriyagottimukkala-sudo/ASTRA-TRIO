# ASTRA-TRIO
<<<<<<< HEAD

> **Discover. Understand. Stay Ahead.**  
> An AI-powered personalized information platform featuring a polished HTML/CSS/JS SaaS dashboard and a scalable Node.js + Express backend scaffold.

---

## Features

1. **Overview Dashboard** — KPI strip, spotlight News Genie cards, mini trend momentum chart, category distribution donut, latest updates preview, and quick assistant prompt launchers.
2. **News Genie** — Discover stories with live search, category filters, sorting (`Latest`, `Most Read`, `Saved`), expandable AI summary panels (TL;DR + key takeaways), bookmarking, copy-to-clipboard, publisher source links, timestamps, and thumbs up/down feedback.
3. **AI Assistant** — Conversational text chat proxied through Node.js/Express with conversation context, workspace awareness, suggested quick prompts, copy button, animated loading indicator, and honest error/retry handling.
4. **AI Trend Tracker** — Emerging topic cards with dependency-free SVG sparklines, momentum bars, category share chart, timeframe selector (`24h`, `7d`, `30d`), clickable topic detail drawer, and an opt-in **Live Public Data (Hacker News Algolia API)** toggle alongside Demo Data.
5. **Instant AI Updates** — Chronological timeline with priority tags (`Breaking`, `Research`, `Update`, `Policy`), unread counter badge in the sidebar, mark-read / mark-all-read, digest copy, and an optional clearly labeled **Demo Auto-Pulse** simulator.
6. **Personalized AI Feed** — Interactive interest picker saved to `localStorage`, live match-score ranking, `"Why you see this"` explanations, Saved Queue tab, and empty/reset states.
7. **Design & Feedback** — Light/Dark theme switcher (persisted + system-aware), responsive desktop/tablet/mobile sidebar drawer, subtle animations honoring `prefers-reduced-motion`, loading skeletons, empty/error states, and a full Feedback modal.

---

## Data Transparency & Security

- **Demo Data clearly labeled:** Default news, updates, trend curves, and local assistant replies are explicitly badged as **Demo** so no live data is ever invented or misrepresented.
- **Real public trend option:** Toggle **Live Public HN** inside **AI Trend Tracker** to fetch real AI stories from Hacker News's keyless public Algolia API (`https://hn.algolia.com/api/v1/search`).
- **No exposed API keys:** Zero API keys appear anywhere in frontend HTML, CSS, or JavaScript. Secrets belong exclusively in `backend/.env` (ignored by `.gitignore`).
- **Verifiable links:** Demo items link to real, stable publisher/research hubs and open safely with `target="_blank" rel="noopener noreferrer"`.

---

## Folder Structure

```text
ASTRA-TRIO/
├── index.html                  # Main SPA shell (sidebar, topbar, modals, toast root)
├── css/
│   ├── tokens.css              # Design tokens (light/dark colors, typography, spacing, radii)
│   ├── base.css                # Reset, base styles, accessibility & animations
│   ├── layout.css              # App shell, sidebar, sticky topbar, mobile drawer
│   ├── components.css          # Cards, buttons, pills, badges, modals, drawers, skeletons, toasts
│   └── views.css               # View-specific layouts & responsive rules
├── js/
│   ├── config.js               # Routes, categories, interest topics, constants
│   ├── utils.js                # Safe escaping, timestamps, clipboard, inline SVG icons
│   ├── state.js                # Centralized client store + localStorage persistence
│   ├── api.js                  # Backend / Live HN / Demo Data adapter
│   ├── components/
│   │   ├── ui.js               # Toasts, modals, drawers, skeleton/empty/error builders
│   │   ├── charts.js           # Offline-safe SVG sparklines, bars & donut chart
│   │   └── feedback.js         # Feedback modal, data-sources modal & thumbs widget
│   ├── views/
│   │   ├── overview.js         # Dashboard home
│   │   ├── newsGenie.js        # News Genie view
│   │   ├── assistant.js        # AI Assistant text chat view
│   │   ├── trends.js           # AI Trend Tracker view
│   │   ├── updates.js          # Instant AI Updates view
│   │   └── feed.js             # Personalized AI Feed view
│   ├── router.js               # Hash router & sidebar sync
│   └── app.js                  # Bootstrap, theme, global search, backend probe
├── data/
│   └── demoData.js             # Curated, clearly labeled sample dataset
├── backend/
│   ├── .env.example            # Server-only secret template
│   ├── package.json            # Express dependencies & scripts
│   ├── server.js               # Express entry point (serves frontend + /api/*)
│   ├── config/env.js           # Environment loader
│   ├── middleware/
│   │   ├── errorHandler.js     # Centralized JSON 404 & error handler
│   │   └── rateLimit.js        # Lightweight in-memory rate limiter
│   ├── services/
│   │   ├── newsService.js      # Provider hook + demo fallback
│   │   ├── trendsService.js    # Live HN Algolia aggregator + 5-min cache
│   │   ├── assistantService.js # LLM proxy hook + demo fallback
│   │   └── feedbackService.js  # Feedback storage starter
│   ├── routes/api.js           # /api REST routes
│   └── data/demoStore.js       # Server-side demo dataset mirror
├── .gitignore
└── README.md
```

---

## How to Run

### Option 1: Open the Frontend Directly (Zero Setup)
ASTRA-TRIO uses classic ordered `<script>` modules (no bundler or CORS errors), so you can simply:
1. Open `index.html` directly in Chrome, Edge, or Firefox — **or**
2. Use the **Live Server** extension in VS Code and click **Go Live**.

All views, search, filters, theme switching, bookmarks, personalization, and feedback work immediately (connect the Express backend for live AI chat).

### Option 2: Run With the Node.js + Express Backend & Live AI Assistant
Requires [Node.js](https://nodejs.org/) v18 or newer.

```bash
cd backend
cp .env.example .env      # On Windows PowerShell: Copy-Item .env.example .env
npm install
npm start
```

Configure a real AI provider inside **`backend/.env`** (never put API keys in frontend files):

- **Google Gemini (default):**
  ```env
  AI_PROVIDER=gemini
  AI_PROVIDER_API_KEY=your_gemini_api_key
  AI_MODEL=gemini-2.0-flash
  ```
- **OpenAI:**
  ```env
  AI_PROVIDER=openai
  AI_PROVIDER_API_KEY=your_openai_api_key
  AI_MODEL=gpt-4o-mini
  ```
- **OpenAI-compatible (Groq, OpenRouter, DeepSeek, or local Ollama):**
  ```env
  AI_PROVIDER=openai-compatible
  AI_BASE_URL=http://localhost:11434/v1/chat/completions
  AI_MODEL=llama3.2
  AI_PROVIDER_API_KEY=
  ```

Restart `npm start`, then open **http://localhost:3000**.  
Check **http://localhost:3000/api/health** to confirm `"aiApiKey": true` and the active `aiProvider`.  
If no key is set or the provider fails, the assistant shows an honest error message with a **Retry** button instead of faking hardcoded AI replies.

---

## Keyboard Shortcuts

- `/` — Focus the global search bar from anywhere.
- `Esc` — Close open modals or drawers.

---

## Roadmap Ideas

- Connect a live news API (NewsAPI / GNews / RSS aggregator) inside `backend/services/newsService.js`.
- Plug in Gemini / OpenAI / local Ollama inside `backend/services/assistantService.js`.
- Persist user accounts, bookmarks, and feedback in SQLite, PostgreSQL, or MongoDB.
- Add push/email digest scheduling for Instant AI Updates.
=======
An AI-powered personalised information platform
>>>>>>> c7d594b3321ecfb8b555c95ca4a1bf1243795b84
