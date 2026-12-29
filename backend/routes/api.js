/* ============================================================================
   ASTRA-TRIO REST API Router
   ============================================================================ */

const express = require('express');
const newsService = require('../services/newsService');
const trendsService = require('../services/trendsService');
const assistantService = require('../services/assistantService');
const feedbackService = require('../services/feedbackService');
const demoStore = require('../data/demoStore');
const env = require('../config/env');

const router = express.Router();

// Health check (never exposes secret API keys)
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ASTRA-TRIO Backend',
    environment: env.nodeEnv,
    configured: {
      newsApiKey: Boolean(env.newsApiKey),
      aiApiKey: env.isAiConfigured(),
      aiProvider: env.aiProvider,
      aiModel: env.aiModel || null
    },
    timestamp: new Date().toISOString()
  });
});

// News Genie
router.get('/news', async (req, res, next) => {
  try {
    const payload = await newsService.fetchNews({ category: req.query.category });
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// Instant AI Updates
router.get('/updates', (req, res) => {
  res.json({
    source: 'backend-demo',
    disclaimer: 'Sample updates from backend/data/demoStore.js.',
    items: demoStore.updates
  });
});

// AI Trend Tracker (supports live public Hacker News aggregation)
router.get('/trends', async (req, res, next) => {
  try {
    const timeframe = ['24h', '7d', '30d'].includes(req.query.timeframe)
      ? req.query.timeframe
      : '24h';
    const payload = await trendsService.fetchLiveTrends(timeframe);
    res.json(payload);
  } catch (err) {
    next(err);
  }
});

// AI Chat Assistant proxy (full conversation context -> configured provider)
router.post('/assistant', async (req, res, next) => {
  try {
    const body = req.body || {};
    const result = await assistantService.generateChatReply({
      messages: body.messages,
      prompt: body.prompt,
      context: body.context
    });
    res.json(result);
  } catch (err) {
    if (err && err.code) {
      return res.status(err.statusCode || 502).json({
        error: err.code,
        message: err.message,
        setupHint: err.setupHint || null
      });
    }
    return next(err);
  }
});

// Feedback endpoints
router.get('/feedback', (req, res) => {
  res.json({ items: feedbackService.listFeedback() });
});

router.post('/feedback', (req, res, next) => {
  try {
    const saved = feedbackService.saveFeedback(req.body || {});
    res.status(201).json({ status: 'saved', item: saved });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
