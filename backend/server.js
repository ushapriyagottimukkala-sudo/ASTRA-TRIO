/* ============================================================================
   ASTRA-TRIO Express Server Entry Point
   Serves the frontend statically AND exposes /api/* REST endpoints.
   ============================================================================ */

const path = require('path');
const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const apiRouter = require('./routes/api');
const { createRateLimiter } = require('./middleware/rateLimit');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Basic security headers (zero extra dependencies)
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '100kb' }));

// Rate-limited REST API
app.use('/api', createRateLimiter({ windowMs: 60_000, max: 90 }), apiRouter);
app.use('/api/*', notFoundHandler);

// Serve the parent frontend directory from the same origin
const frontendDir = path.join(__dirname, '..');
app.use(express.static(frontendDir));

app.get('*', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.use(errorHandler);

app.listen(env.port, '0.0.0.0', () => {
  console.log(`ASTRA-TRIO running at http://localhost:${env.port}`);
  console.log(`API health check:   http://localhost:${env.port}/api/health`);
});
