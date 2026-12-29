/* ============================================================================
   ASTRA-TRIO Modular AI Assistant Service (Server-side ONLY)
   ----------------------------------------------------------------------------
   Architecture:
     Frontend -> Express (/api/assistant) -> Configured AI Provider -> Response

   Supported providers (via backend/.env):
     - gemini             (Google Gemini REST API)
     - openai             (OpenAI Chat Completions REST API)
     - openai-compatible  (OpenRouter, Groq, Together, DeepSeek, or local Ollama)

   IMPORTANT:
     - API keys are NEVER exposed to the browser.
     - No fake/hardcoded AI responses are returned when the provider is unconfigured.
   ============================================================================ */

const env = require('../config/env');

const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 3000;

function createServiceError(message, statusCode, code, setupHint) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  if (setupHint) err.setupHint = setupHint;
  return err;
}

function sanitizeMessages(rawMessages, fallbackPrompt) {
  const list = [];

  if (Array.isArray(rawMessages)) {
    for (const msg of rawMessages) {
      if (!msg || typeof msg.content !== 'string' && typeof msg.text !== 'string') continue;
      const role = msg.role === 'user' ? 'user' : msg.role === 'assistant' || msg.role === 'ai' ? 'assistant' : null;
      if (!role) continue;
      const content = String(msg.content != null ? msg.content : msg.text).trim().slice(0, MAX_MESSAGE_CHARS);
      if (!content) continue;
      list.push({ role, content });
    }
  }

  if (list.length === 0 && typeof fallbackPrompt === 'string' && fallbackPrompt.trim()) {
    list.push({ role: 'user', content: fallbackPrompt.trim().slice(0, MAX_MESSAGE_CHARS) });
  }

  return list.slice(-MAX_HISTORY_MESSAGES);
}

function buildSystemPrompt(context) {
  const lines = [
    'You are Astra, the intelligent conversational AI assistant inside ASTRA-TRIO ("Discover. Understand. Stay Ahead.").',
    'Guidelines:',
    '- Give natural, clear, well-structured, genuinely helpful answers across news, technology, AI trends, and general topics.',
    '- Remember and build upon prior messages in the conversation so follow-up questions feel seamless.',
    '- Use the ASTRA-TRIO workspace snapshot below ONLY when it is relevant to the user question.',
    '- IMPORTANT TRANSPARENCY RULE: Clearly distinguish between (a) verified/sourced external facts, (b) AI-generated explanation/analysis, and (c) clearly labeled demo/sample records inside the workspace snapshot.',
    '- Never fabricate live breaking news events, fake citations, or invented URLs. If you do not have real-time web access, say so honestly while still giving accurate context and reasoning.',
    '- Keep replies concise and readable unless the user asks for deep detail.'
  ];

  if (context && typeof context === 'object') {
    const sections = [];

    if (Array.isArray(context.interests) && context.interests.length > 0) {
      sections.push(`User's selected interests: ${context.interests.slice(0, 15).join(', ')}`);
    }

    if (Array.isArray(context.news) && context.news.length > 0) {
      const newsLines = context.news.slice(0, 8).map((n) => {
        const tag = n.isDemo ? '[DEMO]' : '[LIVE]';
        const saved = n.saved ? ' [SAVED]' : '';
        return `  - ${tag}${saved} "${String(n.title || '').slice(0, 140)}" (${String(n.category || 'General')}, source: ${String(n.sourceName || 'Unknown')}) — ${String(n.tldr || '').slice(0, 200)}`;
      });
      sections.push(`News Genie snapshot:\n${newsLines.join('\n')}`);
    }

    if (Array.isArray(context.trends) && context.trends.length > 0) {
      const trendLabel = context.trendDataSource === 'live-hn' ? 'Live Public Hacker News' : 'DEMO Sample';
      const trendLines = context.trends.slice(0, 6).map((t) => {
        return `  - ${String(t.topic || '').slice(0, 80)} (${String(t.category || 'General')}, momentum ${t.momentum}/100, ${String(t.changePct || '')})`;
      });
      sections.push(`AI Trend Tracker (${trendLabel}, timeframe ${context.trendTimeframe || '24h'}):\n${trendLines.join('\n')}`);
    }

    if (Array.isArray(context.updates) && context.updates.length > 0) {
      const updLines = context.updates.slice(0, 5).map((u) => {
        return `  - [${String(u.type || 'update').toUpperCase()}${u.unread ? ', UNREAD' : ''}] ${String(u.title || '').slice(0, 120)} (${String(u.sourceName || 'Unknown')})`;
      });
      sections.push(`Instant Updates snapshot (${Number(context.unreadCount) || 0} unread):\n${updLines.join('\n')}`);
    }

    if (sections.length > 0) {
      lines.push('', 'Current ASTRA-TRIO Workspace Context:', ...sections);
    }
  }

  return lines.join('\n');
}

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.aiTimeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err.name === 'AbortError') {
      throw createServiceError(
        `AI provider timed out after ${Math.round(env.aiTimeoutMs / 1000)}s.`,
        504,
        'AI_TIMEOUT',
        'Try a shorter prompt or retry in a moment.'
      );
    }
    throw createServiceError(
      'Unable to reach the configured AI provider from the backend server.',
      502,
      'AI_NETWORK_ERROR',
      'Verify your internet connection, firewall, or AI_BASE_URL setting in backend/.env.'
    );
  } finally {
    clearTimeout(timer);
  }
}

async function callGemini(messages, systemPrompt) {
  const model = env.aiModel || 'gemini-3.1-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  // Map roles and merge consecutive same-role messages so Gemini always receives valid alternating turns
  const rawContents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    text: m.content
  }));
  while (rawContents.length > 1 && rawContents[0].role === 'model') {
    rawContents.shift();
  }
  const contents = [];
  for (const turn of rawContents) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n\n${turn.text}`;
    } else {
      contents.push({ role: turn.role, parts: [{ text: turn.text }] });
    }
  }

  const res = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': env.aiApiKey
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 2048
      }
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const providerStatus = (data && data.error && data.error.status) || '';
    const providerMsg = (data && data.error && data.error.message) || `HTTP ${res.status}`;
    const lowMsg = providerMsg.toLowerCase();

    // Safe diagnostic log (never logs API key or full request headers)
    console.error(`[ASTRA-TRIO Gemini] HTTP ${res.status} (${providerStatus || 'error'}) model=${model}`);

    if (
      res.status === 401 ||
      res.status === 403 ||
      providerStatus === 'UNAUTHENTICATED' ||
      providerStatus === 'PERMISSION_DENIED' ||
      (res.status === 400 && (lowMsg.includes('api key') || lowMsg.includes('api_key_invalid')))
    ) {
      throw createServiceError(
        'Gemini rejected the API key or denied permission. Check AI_PROVIDER_API_KEY in backend/.env.',
        401,
        'AI_AUTH_ERROR',
        'Verify your Gemini API key is active and permitted to call the Generative Language API, then restart the server.'
      );
    }

    if (res.status === 404 || providerStatus === 'NOT_FOUND') {
      throw createServiceError(
        `Gemini model "${model}" was not found or is unsupported for this API key.`,
        404,
        'AI_MODEL_NOT_FOUND',
        'Update AI_MODEL in backend/.env to a supported model such as gemini-3.1-flash-lite and restart.'
      );
    }

    if (res.status === 429 || providerStatus === 'RESOURCE_EXHAUSTED') {
      const isQuota = lowMsg.includes('quota') || lowMsg.includes('billing') || lowMsg.includes('exceeded your current');
      throw createServiceError(
        isQuota
          ? 'Gemini API quota has been exhausted for this key.'
          : 'Gemini rate limit reached (too many requests in a short window).',
        429,
        isQuota ? 'AI_QUOTA_EXCEEDED' : 'AI_RATE_LIMIT',
        isQuota
          ? 'Check your Google AI Studio usage/billing limits or switch to a key with remaining quota.'
          : 'Wait a few seconds and click Retry.'
      );
    }

    if (res.status === 503 || providerStatus === 'UNAVAILABLE') {
      throw createServiceError(
        `Gemini model "${model}" is temporarily unavailable right now.`,
        503,
        'AI_SERVICE_UNAVAILABLE',
        'This is usually temporary — click Retry in a moment.'
      );
    }

    if (res.status === 400) {
      throw createServiceError(
        `Gemini could not process this request: ${providerMsg}`,
        400,
        'AI_BAD_REQUEST',
        'Try shortening or rephrasing your message.'
      );
    }

    throw createServiceError(
      `Gemini returned an upstream error (HTTP ${res.status}): ${providerMsg}`,
      502,
      'AI_PROVIDER_ERROR',
      'Click Retry in a moment or check the backend console logs.'
    );
  }

  const candidate = data?.candidates?.[0];
  const parts = candidate?.content?.parts || [];
  const reply = parts
    .filter((p) => p && !p.thought && typeof p.text === 'string')
    .map((p) => p.text)
    .join('')
    .trim();

  if (!reply) {
    const blockReason = data?.promptFeedback?.blockReason;
    const finishReason = candidate?.finishReason;
    if (blockReason || finishReason === 'SAFETY' || finishReason === 'RECITATION') {
      throw createServiceError(
        `Gemini blocked this response (${blockReason || finishReason}). Please rephrase your question.`,
        422,
        'AI_RESPONSE_BLOCKED',
        'Try asking in a different way.'
      );
    }
    throw createServiceError(
      `Gemini returned an empty response${finishReason ? ` (${finishReason})` : ''}. Please try again.`,
      502,
      'AI_EMPTY_RESPONSE',
      'Try rephrasing your question and sending again.'
    );
  }

  return { reply, provider: 'gemini', model };
}

async function callOpenAICompatible(messages, systemPrompt) {
  const isCustom = env.aiProvider === 'openai-compatible';
  const endpoint = isCustom
    ? env.aiBaseUrl
    : env.aiBaseUrl || 'https://api.openai.com/v1/chat/completions';
  const model = env.aiModel || (isCustom ? 'default' : 'gpt-4o-mini');

  if (!endpoint) {
    throw createServiceError(
      'AI_BASE_URL is required when AI_PROVIDER=openai-compatible.',
      503,
      'AI_NOT_CONFIGURED',
      'Set AI_BASE_URL (e.g. https://api.groq.com/openai/v1/chat/completions) in backend/.env.'
    );
  }

  const headers = { 'Content-Type': 'application/json' };
  if (env.aiApiKey) {
    headers.Authorization = `Bearer ${env.aiApiKey}`;
  }

  const apiMessages = [{ role: 'system', content: systemPrompt }, ...messages];
  const res = await fetchWithTimeout(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: apiMessages,
      temperature: 0.7,
      max_tokens: 900
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const providerMsg = (data && data.error && (data.error.message || data.error)) || `HTTP ${res.status}`;
    if (res.status === 401 || res.status === 403) {
      throw createServiceError(
        `AI provider authentication failed (${env.aiProvider}). Check AI_PROVIDER_API_KEY in backend/.env.`,
        401,
        'AI_AUTH_ERROR'
      );
    }
    if (res.status === 429) {
      throw createServiceError(
        'AI provider rate limit exceeded. Please wait briefly and try again.',
        429,
        'AI_RATE_LIMIT'
      );
    }
    throw createServiceError(`AI provider error: ${providerMsg}`, 502, 'AI_PROVIDER_ERROR');
  }

  const reply = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!reply) {
    throw createServiceError(
      'AI provider returned an empty response. Please try again.',
      502,
      'AI_EMPTY_RESPONSE'
    );
  }

  return { reply, provider: env.aiProvider, model };
}

async function generateChatReply({ messages, prompt, context } = {}) {
  const history = sanitizeMessages(messages, prompt);
  if (history.length === 0) {
    throw createServiceError('Please enter a message before sending.', 400, 'EMPTY_PROMPT');
  }

  if (!env.isAiConfigured()) {
    throw createServiceError(
      `No AI provider key is configured on the server (AI_PROVIDER="${env.aiProvider}").`,
      503,
      'AI_NOT_CONFIGURED',
      'Copy backend/.env.example to backend/.env, set AI_PROVIDER and AI_PROVIDER_API_KEY, then restart `npm start`.'
    );
  }

  const systemPrompt = buildSystemPrompt(context);

  let result;
  if (env.aiProvider === 'gemini') {
    result = await callGemini(history, systemPrompt);
  } else if (env.aiProvider === 'openai' || env.aiProvider === 'openai-compatible') {
    result = await callOpenAICompatible(history, systemPrompt);
  } else {
    throw createServiceError(
      `Unsupported AI_PROVIDER "${env.aiProvider}". Use "gemini", "openai", or "openai-compatible".`,
      503,
      'AI_INVALID_PROVIDER'
    );
  }

  return {
    source: 'ai-live',
    provider: result.provider,
    model: result.model,
    reply: result.reply,
    disclaimer: 'AI-generated response. Verify factual or time-sensitive claims against linked primary sources.'
  };
}

module.exports = {
  generateChatReply,
  sanitizeMessages,
  buildSystemPrompt
};
