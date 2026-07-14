// ─────────────────────────────────────────────────────────────
// Provider dispatch. One module, zero SDKs — plain fetch only.
// Model IDs are treated as pass-through strings (no validation),
// so the list in src/lib/models.ts stays editable if IDs change.
// ─────────────────────────────────────────────────────────────

const DEFAULT_BASES = {
  openai: 'https://api.openai.com',
  gemini: 'https://generativelanguage.googleapis.com',
  anthropic: 'https://api.anthropic.com',
  grok: 'https://api.x.ai',
  deepseek: 'https://api.deepseek.com',
};

export const PROVIDERS = {
  openai: { label: 'OpenAI', envKeys: ['OPENAI_API_KEY'], baseEnv: 'OPENAI_BASE_URL' },
  gemini: { label: 'Gemini', envKeys: ['GEMINI_API_KEY', 'GOOGLE_API_KEY'], baseEnv: 'GEMINI_BASE_URL' },
  anthropic: { label: 'Anthropic', envKeys: ['ANTHROPIC_API_KEY'], baseEnv: 'ANTHROPIC_BASE_URL' },
  grok: { label: 'Grok (xAI)', envKeys: ['XAI_API_KEY', 'GROK_API_KEY'], baseEnv: 'XAI_BASE_URL' },
  deepseek: { label: 'DeepSeek', envKeys: ['DEEPSEEK_API_KEY'], baseEnv: 'DEEPSEEK_BASE_URL' },
};

export function baseUrl(provider) {
  const cfg = PROVIDERS[provider];
  const override = cfg.baseEnv ? process.env[cfg.baseEnv] : undefined;
  return (override || DEFAULT_BASES[provider]).replace(/\/+$/, '');
}

function clampTemp(provider, t) {
  const n = Number(t);
  if (!Number.isFinite(n)) return undefined;
  const max = provider === 'anthropic' ? 1 : 2; // Anthropic caps temperature at 1
  return Math.min(Math.max(n, 0), max);
}

/**
 * Fire the upstream request for a generation. Returns the raw fetch Response
 * (streaming or not) so the caller can decide how to consume it.
 */
export function callProvider({ provider, model, systemInstructions, userMessage, temperature, stream, key, signal }) {
  const base = baseUrl(provider);
  const temp = clampTemp(provider, temperature);

  // OpenAI-compatible chat completions (OpenAI, xAI/Grok, DeepSeek)
  if (provider === 'openai' || provider === 'grok' || provider === 'deepseek') {
    return fetch(`${base}/v1/chat/completions`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          ...(systemInstructions ? [{ role: 'system', content: systemInstructions }] : []),
          { role: 'user', content: userMessage },
        ],
        ...(temp !== undefined ? { temperature: temp } : {}),
        stream: !!stream,
      }),
    });
  }

  if (provider === 'anthropic') {
    return fetch(`${base}/v1/messages`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model,
        max_tokens: 2048,
        ...(systemInstructions ? { system: systemInstructions } : {}),
        messages: [{ role: 'user', content: userMessage }],
        ...(temp !== undefined ? { temperature: temp } : {}),
        stream: !!stream,
      }),
    });
  }

  if (provider === 'gemini') {
    const m = String(model).replace(/^models\//, '');
    const method = stream ? ':streamGenerateContent?alt=sse' : ':generateContent';
    return fetch(`${base}/v1beta/models/${encodeURIComponent(m)}${method}`, {
      method: 'POST',
      signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        ...(systemInstructions ? { systemInstruction: { parts: [{ text: systemInstructions }] } } : {}),
        contents: [{ role: 'user', parts: [{ text: userMessage }] }],
        generationConfig: {
          ...(temp !== undefined ? { temperature: temp } : {}),
        },
      }),
    });
  }

  throw new Error(`Unknown provider "${provider}"`);
}

/** Pull the full text out of a non-streaming provider response body. */
export function extractText(provider, data) {
  switch (provider) {
    case 'openai':
    case 'grok':
    case 'deepseek':
      return data?.choices?.[0]?.message?.content ?? '';
    case 'anthropic':
      return (data?.content ?? [])
        .filter((b) => b?.type === 'text')
        .map((b) => b.text)
        .join('');
    case 'gemini':
      return (data?.candidates?.[0]?.content?.parts ?? [])
        .map((p) => p?.text ?? '')
        .join('');
    default:
      return '';
  }
}

/** Pull a text delta out of one parsed SSE event. Returns '' when the event carries no text. */
export function extractDelta(provider, json) {
  switch (provider) {
    case 'openai':
    case 'grok':
    case 'deepseek':
      return json?.choices?.[0]?.delta?.content ?? '';
    case 'anthropic':
      return json?.type === 'content_block_delta' ? json?.delta?.text ?? '' : '';
    case 'gemini':
      return (json?.candidates?.[0]?.content?.parts ?? [])
        .map((p) => p?.text ?? '')
        .join('');
    default:
      return '';
  }
}

/** Detect an error payload inside an SSE event; returns a string or null. */
export function extractStreamError(provider, json) {
  if (provider === 'anthropic' && json?.type === 'error') {
    return JSON.stringify(json.error ?? json);
  }
  if (json?.error) {
    return typeof json.error === 'string' ? json.error : JSON.stringify(json.error);
  }
  return null;
}

/**
 * Cheap connectivity + auth check: hits each provider's list-models endpoint.
 * Returns { ok, status, error? } with the provider's error body verbatim.
 */
export async function testProvider(provider, key) {
  const base = baseUrl(provider);
  let url;
  const headers = {};
  if (provider === 'anthropic') {
    url = `${base}/v1/models`;
    headers['x-api-key'] = key;
    headers['anthropic-version'] = '2023-06-01';
  } else if (provider === 'gemini') {
    url = `${base}/v1beta/models`;
    headers['x-goog-api-key'] = key;
  } else {
    url = `${base}/v1/models`;
    headers.Authorization = `Bearer ${key}`;
  }
  const r = await fetch(url, { headers });
  if (r.ok) return { ok: true, status: r.status };
  const body = await r.text();
  return { ok: false, status: r.status, error: body.slice(0, 4000) };
}
