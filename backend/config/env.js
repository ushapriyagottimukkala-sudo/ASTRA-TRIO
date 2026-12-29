/* ============================================================================
   Environment Configuration (Server-side ONLY)
   ============================================================================ */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const aiProvider = String(process.env.AI_PROVIDER || 'gemini').trim().toLowerCase();
const defaultModels = {
  gemini: 'gemini-3.1-flash-lite',
  openai: 'gpt-4o-mini',
  'openai-compatible': ''
};

module.exports = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  newsApiKey: process.env.NEWS_API_KEY || '',
  aiProvider,
  aiApiKey: process.env.AI_PROVIDER_API_KEY || '',
  aiModel: process.env.AI_MODEL || defaultModels[aiProvider] || '',
  aiBaseUrl: process.env.AI_BASE_URL || '',
  aiTimeoutMs: Number(process.env.AI_REQUEST_TIMEOUT_MS) || 60000,
  isAiConfigured() {
    if (aiProvider === 'openai-compatible') {
      return Boolean(this.aiBaseUrl && (this.aiApiKey || this.aiBaseUrl.includes('localhost') || this.aiBaseUrl.includes('127.0.0.1')));
    }
    return Boolean(this.aiApiKey);
  }
};
