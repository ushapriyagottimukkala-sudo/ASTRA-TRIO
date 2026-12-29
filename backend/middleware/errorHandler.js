/* ============================================================================
   Centralized 404 & Error Handling Middleware
   ============================================================================ */

function notFoundHandler(req, res) {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} does not exist.`
  });
}

function errorHandler(err, req, res, next) {
  console.error('[ASTRA-TRIO API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: status === 500 ? 'An unexpected server error occurred.' : err.message
  });
}

module.exports = { notFoundHandler, errorHandler };
