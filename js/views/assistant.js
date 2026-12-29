/* ============================================================================
   ASTRA-TRIO View: AI Assistant (Text Chat + Compact Voice Controls)
   ----------------------------------------------------------------------------
   - Reuses the existing Express backend (POST /api/assistant -> Gemini).
   - Adds optional browser SpeechRecognition (mic -> text -> Gemini) and
     SpeechSynthesis (read replies aloud + Stop button).
   - Full text chat always works even if mic access is denied or unsupported.
   ============================================================================ */

(function () {
  window.AstraTrio = window.AstraTrio || {};
  window.AstraTrio.views = window.AstraTrio.views || {};

  var CONFIG = window.AstraTrio.CONFIG;
  var utils = window.AstraTrio.utils;
  var store = window.AstraTrio.store;
  var ui = window.AstraTrio.ui;
  var api = window.AstraTrio.api;
  var feedback = window.AstraTrio.feedback;

  var SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var hasSpeechOutput = 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';

  var recognition = null;
  var isGenerating = false;
  var isListening = false;
  var isSpeaking = false;
  var speakingMsgId = null;
  var autoSpeak = true;
  var voiceNotice = '';
  var voiceNoticeKind = 'warning';

  // Restore auto-speak preference safely
  try {
    var savedAutoSpeak = localStorage.getItem('astra-trio.autoSpeak');
    if (savedAutoSpeak === '0') autoSpeak = false;
  } catch (e) {
    /* ignore */
  }

  function saveAutoSpeak(val) {
    autoSpeak = Boolean(val);
    try {
      localStorage.setItem('astra-trio.autoSpeak', autoSpeak ? '1' : '0');
    } catch (e) {
      /* ignore */
    }
  }

  function getActiveContainer() {
    return store.get().route === 'assistant' ? document.getElementById('view-container') : null;
  }

  function stopSpeaking(skipRender) {
    if (hasSpeechOutput) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {
        /* ignore */
      }
    }
    isSpeaking = false;
    speakingMsgId = null;
    if (!skipRender) {
      var c = getActiveContainer();
      if (c) render(c);
    }
  }

  function speakText(text, msgId) {
    if (!hasSpeechOutput) {
      voiceNotice = 'Text-to-speech is not supported in this browser.';
      voiceNoticeKind = 'warning';
      ui.toast(voiceNotice, 'warning', 2600);
      var cErr = getActiveContainer();
      if (cErr) render(cErr);
      return;
    }

    var cleanText = String(text || '').replace(/\s+/g, ' ').trim();
    if (!cleanText) return;

    // Toggle off if the same message is already playing
    if (isSpeaking && msgId && speakingMsgId === msgId) {
      stopSpeaking();
      return;
    }

    stopSpeaking(true);
    stopListening(true);

    try {
      var utter = new SpeechSynthesisUtterance(cleanText);
      utter.rate = 1.0;
      utter.pitch = 1.0;
      utter.onstart = function () {
        isSpeaking = true;
        speakingMsgId = msgId || '__active__';
        var c = getActiveContainer();
        if (c) render(c);
      };
      utter.onend = function () {
        isSpeaking = false;
        speakingMsgId = null;
        var c = getActiveContainer();
        if (c) render(c);
      };
      utter.onerror = function (event) {
        isSpeaking = false;
        speakingMsgId = null;
        if (event && event.error && event.error !== 'interrupted' && event.error !== 'canceled') {
          voiceNotice = 'Could not play spoken reply (' + event.error + '). Text reply is shown in chat.';
          voiceNoticeKind = 'warning';
        }
        var c = getActiveContainer();
        if (c) render(c);
      };
      isSpeaking = true;
      speakingMsgId = msgId || '__active__';
      window.speechSynthesis.speak(utter);
      var cStart = getActiveContainer();
      if (cStart) render(cStart);
    } catch (e) {
      isSpeaking = false;
      speakingMsgId = null;
      voiceNotice = 'Unable to start speech playback in this browser.';
      voiceNoticeKind = 'warning';
    }
  }

  function stopListening(skipRender) {
    if (recognition) {
      try {
        recognition.abort();
      } catch (e) {
        /* ignore */
      }
      recognition = null;
    }
    isListening = false;
    if (!skipRender) {
      var c = getActiveContainer();
      if (c) render(c);
    }
  }

  function render(container) {
    var s = store.get();

    var statusBadgeHtml = s.aiConfigured
      ? '<span class="badge badge--live">Live AI · ' + utils.escapeHtml(s.aiModel || s.aiProvider || 'Connected') + '</span>'
      : s.backendConnected
        ? '<span class="badge badge--demo">API Online · AI Key Missing</span>'
        : '<span class="badge badge--danger">AI Backend Offline</span>';

    var statusNoticeHtml = s.aiConfigured
      ? ''
      : '<div class="alert ' +
        (s.backendConnected ? 'alert--warning' : 'alert--info') +
        ' assistant-status-banner">' +
        utils.icon('info') +
        '<div class="text-xs">' +
        (s.backendConnected
          ? '<strong>Server connected, AI key not configured yet.</strong> Add <code>AI_PROVIDER</code> and <code>AI_PROVIDER_API_KEY</code> in <code>backend/.env</code> and restart the server for live conversational replies.'
          : '<strong>Live AI requires the Express backend.</strong> Run <code>cd backend && node server.js</code> with your key in <code>backend/.env</code>, then open <code>http://localhost:3000</code>.') +
        '</div></div>';

    var voiceStateKey = isListening
      ? 'listening'
      : isGenerating
        ? 'processing'
        : isSpeaking
          ? 'speaking'
          : 'ready';

    var voiceStateLabel = isListening
      ? 'Listening...'
      : isGenerating
        ? 'Processing...'
        : isSpeaking
          ? 'Speaking reply...'
          : SpeechRecognitionAPI
            ? 'Voice & text ready'
            : 'Text mode (mic unsupported)';

    container.innerHTML =
      '<div class="view-container view-enter">' +
      '<div class="section-header">' +
      '<div>' +
      '<h2 class="section-title">AI Assistant</h2>' +
      '<p class="section-desc">Type or speak to chat with Gemini via your Express backend — with memory and spoken replies.</p></div>' +
      '<div class="section-actions">' +
      statusBadgeHtml +
      '<button type="button" class="btn btn-secondary btn-sm" id="chat-clear-btn">' +
      utils.icon('trash') +
      '<span>Clear chat</span></button></div></div>' +
      statusNoticeHtml +
      '<div class="assistant-layout">' +
      /* Left Compact Voice & Prompts Card */
      '<aside class="card assistant-prompts-panel" aria-label="Voice controls and quick prompts">' +
      '<div class="voice-compact-bar voice-compact-bar--' +
      voiceStateKey +
      '" role="status" aria-live="polite">' +
      '<span class="voice-state-dot" aria-hidden="true"></span>' +
      '<span class="voice-compact-label">' +
      utils.escapeHtml(voiceStateLabel) +
      '</span>' +
      (isSpeaking
        ? '<button type="button" class="btn btn-secondary btn-xs" id="btn-stop-speech" aria-label="Stop speech playback">' +
          utils.icon('stop') +
          '<span>Stop</span></button>'
        : isListening
          ? '<button type="button" class="btn btn-secondary btn-xs" id="btn-stop-listen" aria-label="Stop listening">' +
            utils.icon('stop') +
            '<span>Stop</span></button>'
          : '') +
      '</div>' +
      '<label class="toggle" style="font-size:0.78rem;">' +
      '<input type="checkbox" id="toggle-autospeak" ' +
      (autoSpeak && hasSpeechOutput ? 'checked' : '') +
      (!hasSpeechOutput ? ' disabled' : '') +
      ' />' +
      '<span class="toggle-track"></span>' +
      '<span>Read replies aloud' +
      (!hasSpeechOutput ? ' (unsupported)' : '') +
      '</span></label>' +
      (voiceNotice
        ? '<div class="alert alert--' +
          utils.escapeHtml(voiceNoticeKind) +
          '" style="padding:8px 10px;font-size:0.75rem;">' +
          utils.icon('alert') +
          '<span>' +
          utils.escapeHtml(voiceNotice) +
          '</span></div>'
        : '') +
      '<div class="divider" style="margin:2px 0;"></div>' +
      '<div class="card-header" style="margin-bottom:0;">' +
      '<h3 class="card-title">' +
      utils.icon('sparkles') +
      '<span>Quick Prompts</span></h3></div>' +
      '<div class="prompt-library">' +
      CONFIG.suggestedPrompts
        .map(function (p) {
          return (
            '<button type="button" class="prompt-btn" data-prompt-chip="' +
            utils.escapeHtml(p) +
            '"' +
            (isGenerating ? ' disabled' : '') +
            '>' +
            utils.escapeHtml(p) +
            '</button>'
          );
        })
        .join('') +
      '</div>' +
      '<div class="divider" style="margin:2px 0;"></div>' +
      '<div class="text-xs text-muted" style="line-height:1.5;">' +
      '<strong>Context connected:</strong> ' +
      s.news.length +
      ' stories, ' +
      s.bookmarks.length +
      ' saved, ' +
      s.interests.length +
      ' interests.' +
      '</div>' +
      '<p class="text-xs text-muted" style="line-height:1.45;">AI-generated replies are labeled separately from verified sources and demo data.</p>' +
      '</aside>' +
      /* Right Chat Thread */
      '<div class="card card--flush chat-card">' +
      '<div class="chat-header">' +
      '<div style="display:flex;align-items:center;gap:10px;">' +
      '<span class="chat-avatar chat-avatar--ai">' +
      utils.icon('sparkles') +
      '</span>' +
      '<div><div class="font-semibold text-sm">ASTRA Copilot</div>' +
      '<div class="text-xs text-muted">Context-aware over your news, trends &amp; bookmarks</div></div></div>' +
      '<span class="badge badge--neutral">' +
      s.chatHistory.length +
      ' msgs</span></div>' +
      '<div class="chat-messages" id="chat-messages" role="log" aria-live="polite">' +
      s.chatHistory
        .map(function (msg) {
          var isUser = msg.role === 'user';
          var isErr = Boolean(msg.isError);
          var isLiveAi = msg.sourceMode === 'ai-live';
          var isThisSpeaking = isSpeaking && speakingMsgId === msg.id;
          var labelText = isUser
            ? utils.relativeTime(msg.timestamp)
            : isErr
              ? 'Service Unavailable · ' + utils.relativeTime(msg.timestamp)
              : isLiveAi
                ? 'AI-Generated' + (msg.provider ? ' · ' + msg.provider : '') + ' · ' + utils.relativeTime(msg.timestamp)
                : msg.sourceMode === 'system'
                  ? 'System Notice · ' + utils.relativeTime(msg.timestamp)
                  : utils.relativeTime(msg.timestamp);
          return (
            '<div class="chat-bubble-row ' +
            (isUser ? 'chat-bubble-row--user' : '') +
            '">' +
            '<span class="chat-avatar ' +
            (isUser ? 'chat-avatar--user' : isErr ? 'chat-avatar--error' : 'chat-avatar--ai') +
            '">' +
            (isUser ? 'You' : isErr ? utils.icon('alert') : utils.icon('sparkles')) +
            '</span>' +
            '<div class="chat-bubble ' +
            (isUser ? 'chat-bubble--user' : isErr ? 'chat-bubble--error' : 'chat-bubble--ai') +
            '">' +
            '<div style="white-space:pre-line;">' +
            utils.escapeHtml(msg.text) +
            '</div>' +
            (isErr && msg.hint
              ? '<div class="text-xs text-muted">' + utils.escapeHtml(msg.hint) + '</div>'
              : '') +
            (isLiveAi && msg.disclaimer
              ? '<div class="ai-disclaimer-note">' + utils.escapeHtml(msg.disclaimer) + '</div>'
              : '') +
            '<div class="chat-bubble-meta">' +
            '<span>' +
            utils.escapeHtml(labelText) +
            '</span>' +
            (!isUser
              ? '<div class="chat-bubble-tools">' +
                (isErr && msg.retryPrompt
                  ? '<button type="button" class="btn btn-secondary btn-xs" data-retry-id="' +
                    utils.escapeHtml(msg.id) +
                    '" data-retry-prompt="' +
                    utils.escapeHtml(msg.retryPrompt) +
                    '"' +
                    (isGenerating ? ' disabled' : '') +
                    '>' +
                    utils.icon('refresh') +
                    '<span>Retry</span></button>'
                  : '') +
                (!isErr
                  ? (hasSpeechOutput
                      ? '<button type="button" class="thumb-btn ' +
                        (isThisSpeaking ? 'is-speaking-btn' : '') +
                        '" data-speak-msg="' +
                        utils.escapeHtml(msg.id) +
                        '" title="' +
                        (isThisSpeaking ? 'Stop reading' : 'Read aloud') +
                        '" aria-label="' +
                        (isThisSpeaking ? 'Stop reading' : 'Read aloud') +
                        '">' +
                        utils.icon(isThisSpeaking ? 'stop' : 'volume') +
                        '</button>'
                      : '') +
                    '<button type="button" class="thumb-btn" data-copy-msg="' +
                    utils.escapeHtml(msg.id) +
                    '" title="Copy reply" aria-label="Copy reply">' +
                    utils.icon('copy') +
                    '</button>' +
                    (isLiveAi ? feedback.renderThumbs('chat-' + msg.id, 'assistant reply') : '')
                  : '') +
                '</div>'
              : '') +
            '</div></div></div>'
          );
        })
        .join('') +
      '</div>' +
      '<form class="chat-composer" id="chat-composer">' +
      '<button type="button" class="chat-mic-btn ' +
      (isListening ? 'is-listening' : '') +
      '" id="chat-mic-btn" aria-label="' +
      (isListening ? 'Stop listening' : 'Speak a question') +
      '" aria-pressed="' +
      (isListening ? 'true' : 'false') +
      '" title="' +
      (SpeechRecognitionAPI
        ? isListening
          ? 'Stop listening'
          : 'Speak a question'
        : 'Speech recognition unavailable in this browser') +
      '"' +
      (isGenerating ? ' disabled' : '') +
      '>' +
      utils.icon(isListening ? 'stop' : SpeechRecognitionAPI ? 'mic' : 'micOff') +
      '</button>' +
      '<input type="text" class="chat-input" id="chat-input" placeholder="' +
      (isListening ? 'Listening... speak your question' : 'Type or tap the mic to ask anything...') +
      '" autocomplete="off" ' +
      (isGenerating ? 'disabled' : '') +
      ' />' +
      '<button type="submit" class="btn btn-primary btn-sm" id="chat-send-btn" ' +
      (isGenerating ? 'disabled' : '') +
      '>' +
      utils.icon('send') +
      '<span>' +
      (isGenerating ? 'Thinking...' : 'Send') +
      '</span></button></form></div></div></div>';

    var messagesEl = container.querySelector('#chat-messages');
    if (messagesEl) messagesEl.scrollTop = messagesEl.scrollHeight;

    function sendPrompt(text, skipUserPush, replaceErrorId) {
      var trimmed = String(text || '').trim();
      if (!trimmed || isGenerating) return;

      // Prevent mic from capturing while processing/reading a reply
      stopListening(true);
      stopSpeaking(true);
      voiceNotice = '';

      if (replaceErrorId) {
        var sNow = store.get();
        sNow.chatHistory = sNow.chatHistory.filter(function (m) {
          return m.id !== replaceErrorId;
        });
      }

      if (!skipUserPush) {
        store.pushChatMessage({
          id: utils.uid('msg'),
          role: 'user',
          text: trimmed,
          timestamp: new Date().toISOString()
        });
      }

      isGenerating = true;
      render(container);

      var logEl = container.querySelector('#chat-messages');
      var thinkingRow = document.createElement('div');
      thinkingRow.className = 'chat-bubble-row';
      thinkingRow.setAttribute('aria-label', 'Generating response');
      thinkingRow.innerHTML =
        '<span class="chat-avatar chat-avatar--ai">' +
        utils.icon('sparkles') +
        '</span>' +
        '<div class="chat-bubble chat-bubble--ai">' +
        '<div class="typing-indicator"><span class="typing-dots"><span></span><span></span><span></span></span><span class="text-xs text-muted">Generating response...</span></div>' +
        '</div>';
      if (logEl) {
        logEl.appendChild(thinkingRow);
        logEl.scrollTop = logEl.scrollHeight;
      }

      api.askAssistant(store.get().chatHistory).then(function (result) {
        isGenerating = false;

        if (result && result.ok) {
          var replyMsg = {
            id: utils.uid('msg'),
            role: 'ai',
            text: result.text,
            timestamp: new Date().toISOString(),
            sourceMode: 'ai-live',
            provider: result.provider,
            model: result.model,
            disclaimer: result.disclaimer
          };
          store.pushChatMessage(replyMsg);
          if (store.get().route === 'assistant') {
            render(container);
            var freshInput = container.querySelector('#chat-input');
            if (freshInput) freshInput.focus();
            if (autoSpeak && hasSpeechOutput) {
              speakText(replyMsg.text, replyMsg.id);
            }
          }
        } else {
          store.pushChatMessage({
            id: utils.uid('msg-err'),
            role: 'ai',
            isError: true,
            text: (result && result.error) || 'AI service is currently unavailable.',
            hint: result && result.hint ? result.hint : null,
            retryPrompt: trimmed,
            timestamp: new Date().toISOString(),
            sourceMode: 'error'
          });
          ui.toast((result && result.error) || 'AI service unavailable.', 'warning', 3200);
          if (store.get().route === 'assistant') {
            render(container);
            var errInput = container.querySelector('#chat-input');
            if (errInput) errInput.focus();
          }
        }
      });
    }

    function toggleVoiceInput() {
      if (isGenerating) return;

      if (isListening) {
        stopListening();
        return;
      }

      if (!SpeechRecognitionAPI) {
        voiceNotice = 'Speech recognition is not supported in this browser (try Chrome or Edge). Text chat still works normally.';
        voiceNoticeKind = 'warning';
        ui.toast('Speech recognition unavailable — use text chat.', 'warning', 2800);
        render(container);
        return;
      }

      // Stop any active audio playback so mic doesn't record the browser speaking
      stopSpeaking(true);
      voiceNotice = '';

      try {
        var rec = new SpeechRecognitionAPI();
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        recognition = rec;

        rec.onstart = function () {
          isListening = true;
          var c = getActiveContainer();
          if (c) render(c);
        };

        rec.onresult = function (event) {
          var transcript = '';
          if (event && event.results && event.results[0] && event.results[0][0]) {
            transcript = String(event.results[0][0].transcript || '').trim();
          }
          recognition = null;
          isListening = false;
          if (!transcript) {
            voiceNotice = 'No speech was detected. Please try again or type your question.';
            voiceNoticeKind = 'info';
            var cEmpty = getActiveContainer();
            if (cEmpty) render(cEmpty);
            return;
          }
          ui.toast('Heard: "' + transcript + '"', 'success', 2000);
          var cSend = getActiveContainer();
          if (cSend) sendPrompt(transcript);
        };

        rec.onerror = function (event) {
          recognition = null;
          isListening = false;
          var errCode = (event && event.error) || 'unknown';
          if (errCode === 'aborted') {
            return;
          } else if (errCode === 'not-allowed' || errCode === 'service-not-allowed') {
            voiceNotice = 'Microphone permission was denied. Enable mic access in your browser or type below.';
            voiceNoticeKind = 'warning';
            ui.toast('Microphone access denied — text chat is still ready.', 'warning', 3000);
          } else if (errCode === 'no-speech') {
            voiceNotice = 'No speech detected. Tap the mic to try again or type below.';
            voiceNoticeKind = 'info';
          } else if (errCode === 'audio-capture') {
            voiceNotice = 'No microphone device was found. Please use the text input below.';
            voiceNoticeKind = 'warning';
          } else {
            voiceNotice = 'Voice input error (' + errCode + '). You can keep typing in chat.';
            voiceNoticeKind = 'warning';
          }
          var c = getActiveContainer();
          if (c) render(c);
        };

        rec.onend = function () {
          if (recognition === rec) {
            recognition = null;
            isListening = false;
            var c = getActiveContainer();
            if (c) render(c);
          }
        };

        rec.start();
      } catch (err) {
        recognition = null;
        isListening = false;
        voiceNotice = 'Could not start microphone right now. Please type your question instead.';
        voiceNoticeKind = 'warning';
        render(container);
      }
    }

    container.querySelector('#chat-mic-btn').addEventListener('click', toggleVoiceInput);

    var stopSpeechBtn = container.querySelector('#btn-stop-speech');
    if (stopSpeechBtn) {
      stopSpeechBtn.addEventListener('click', function () {
        stopSpeaking();
      });
    }

    var stopListenBtn = container.querySelector('#btn-stop-listen');
    if (stopListenBtn) {
      stopListenBtn.addEventListener('click', function () {
        stopListening();
      });
    }

    var autoSpeakToggle = container.querySelector('#toggle-autospeak');
    if (autoSpeakToggle) {
      autoSpeakToggle.addEventListener('change', function (e) {
        saveAutoSpeak(e.target.checked);
        if (!autoSpeak) stopSpeaking(true);
        ui.toast(autoSpeak ? 'Replies will be read aloud.' : 'Auto-speak turned off.', 'info', 1800);
      });
    }

    container.querySelector('#chat-clear-btn').addEventListener('click', function () {
      stopListening(true);
      stopSpeaking(true);
      voiceNotice = '';
      store.clearChat();
      render(container);
      ui.toast('Conversation cleared.', 'info', 1800);
    });

    container.querySelector('#chat-composer').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = container.querySelector('#chat-input');
      var value = input.value;
      input.value = '';
      sendPrompt(value);
    });

    container.querySelectorAll('[data-prompt-chip]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sendPrompt(btn.getAttribute('data-prompt-chip'));
      });
    });

    container.querySelectorAll('[data-speak-msg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-speak-msg');
        var msg = s.chatHistory.find(function (m) {
          return m.id === id;
        });
        if (msg) speakText(msg.text, msg.id);
      });
    });

    container.querySelectorAll('[data-copy-msg]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-copy-msg');
        var msg = s.chatHistory.find(function (m) {
          return m.id === id;
        });
        if (!msg) return;
        utils.copyText(msg.text).then(function () {
          ui.toast('Reply copied to clipboard.', 'success', 1800);
        });
      });
    });

    container.querySelectorAll('[data-retry-prompt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        sendPrompt(btn.getAttribute('data-retry-prompt'), true, btn.getAttribute('data-retry-id'));
      });
    });

    feedback.bindThumbs(container);

    // Handle quick prompts launched from Overview
    if (window.AstraTrio.pendingPrompt) {
      var queued = window.AstraTrio.pendingPrompt;
      window.AstraTrio.pendingPrompt = null;
      sendPrompt(queued);
    }
  }

  window.AstraTrio.views.assistant = {
    render: render,
    cleanup: function () {
      stopListening(true);
      stopSpeaking(true);
    }
  };
})();
