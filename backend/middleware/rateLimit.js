/* ============================================================================
   Lightweight In-Memory Rate Limiter for /api routes
   Replace with Redis-backed limiting (e.g., express-rate-limit) in production.
   ============================================================================ */

function createRateLimiter({ windowMs = 60_000, max = 90 } = {}) {
  const hits = new Map();

  return (req, res, next) => {
    const key = req.ip || 'unknown';
    const now = Date.now();
    const record = hits.get(key) || { count: 0, resetAt: now + windowMs };

    if (now > record.resetAt) {
      record.count = 0;
      record.resetAt = now + windowMs;
    }

    record.count += 1;
    hits.set(key, record);

    if (record.count > max) {
      return res.status(429).json({
        error: 'TooManyRequests',
        message: 'Rate limit exceeded. Please wait a moment and retry.'
      });
    }
    return next();
  };
}

module.exports = { createRateLimiter };
