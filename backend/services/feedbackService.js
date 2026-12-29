/* ============================================================================
   Feedback Service (In-memory starter storage)
   Swap with MongoDB / PostgreSQL / SQLite when deploying to production.
   ============================================================================ */

const feedbackEntries = [];

function listFeedback() {
  return feedbackEntries.slice();
}

function saveFeedback({ rating, category, message }) {
  const safeMessage = String(message || '').trim();
  if (!safeMessage) {
    const err = new Error('Feedback message is required.');
    err.statusCode = 400;
    throw err;
  }

  const record = {
    id: `fb-${Date.now()}`,
    rating: Math.min(5, Math.max(1, Number(rating) || 5)),
    category: String(category || 'General').slice(0, 60),
    message: safeMessage.slice(0, 1200),
    createdAt: new Date().toISOString()
  };

  feedbackEntries.unshift(record);
  if (feedbackEntries.length > 200) feedbackEntries.pop();
  return record;
}

module.exports = { listFeedback, saveFeedback };
