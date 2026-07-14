// ─────────────────────────────────────────────────────────────
// Vibe Code Prompt Generator — backend proxy.
//
// The frontend only ever sends:
//   { provider, model, systemInstructions, userMessage, temperature, stream }
// Keys live here (env vars or the operator settings panel) and are
// never exposed to the client.
//
// Exported as `app` so it can be wrapped by Firebase Functions /
// Cloud Run without changes (see README).
// ─────────────────────────────────────────────────────────────

import express from 'express';
import { existsSync, readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  PROVIDERS,
  callProvider,
  extractText,
  extractDelta,
  extractStreamError,
  testProvider,
} from './providers.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SECRETS_PATH = path.join(__dirname, 'secrets.local.json');
const PORT = Number(process.env.PORT || 8787);

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// ── CORS (only when the frontend is hosted separately) ──────
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (ALLOWED_ORIGINS.includes('*') || ALLOWED_ORIGINS.includes(origin))) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGINS.includes('*') ? '*' : origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-token');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ── Key storage: env vars + runtime overrides from the panel ─
let runtimeKeys = {};
try {
  if (existsSync(SECRETS_PATH)) {
    runtimeKeys = JSON.parse(readFileSync(SECRETS_PATH, 'utf8'));
  }
} catch {
  runtimeKeys = {};
}

function persistRuntimeKeys() {
  try {
    writeFileSync(SECRETS_PATH, JSON.stringify(runtimeKeys, null, 2), { mode: 0o600 });
  } catch (err) {
    console.warn('Could not persist runtime keys (read-only filesystem?):', err.message);
  }
}

function getKey(provider) {
  if (runtimeKeys[provider]) return { key: runtimeKeys[provider], source: 'runtime' };
  for (const name of PROVIDERS[provider].envKeys) {
    if (process.env[name]) return { key: process.env[name], source: 'env' };
  }
  return null;
}

function keyHint(key) {
  return key.length > 8 ? `…${key.slice(-4)}` : '(set)';
}

// ── Operator auth: require x-admin-token when ADMIN_TOKEN set ─
function requireAdmin(req, res, next) {
  const token = process.env.ADMIN_TOKEN;
  if (!token) return next(); // open in local/dev when no token configured
  if (req.get('x-admin-token') === token) return next();
  return res.status(401).json({ error: 'Missing or invalid x-admin-token header.' });
}

// ── Naive per-IP rate limit on generations ───────────────────
const RATE = Number(process.env.RATE_LIMIT_PER_MIN ?? 20);
const hits = new Map();
function rateLimit(req, res, next) {
  if (!RATE) return next();
  const ip = req.ip || 'unknown';
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= RATE) {
    return res.status(429).json({
      error: `Rate limit reached: ${RATE} generations per minute per IP. (Operator: set RATE_LIMIT_PER_MIN to change.)`,
    });
  }
  recent.push(now);
  hits.set(ip, recent);
  next();
}

// ── POST /api/generate ───────────────────────────────────────
app.post('/api/generate', rateLimit, async (req, res) => {
  const { provider, model, systemInstructions, userMessage, temperature, stream } = req.body ?? {};

  if (!provider || !PROVIDERS[provider]) {
    return res.status(400).json({ error: `Unknown provider "${provider}". Expected one of: ${Object.keys(PROVIDERS).join(', ')}` });
  }
  if (!model || typeof model !== 'string') {
    return res.status(400).json({ error: 'Missing "model".' });
  }
  const cred = getKey(provider);
  if (!cred) {
    return res.status(401).json({
      error: `No API key configured for ${PROVIDERS[provider].label}. Set ${PROVIDERS[provider].envKeys[0]} or add one in the service panel (gear icon).`,
    });
  }

  // Abort the upstream call if the *client* disconnects mid-response.
  // (req 'close' fires as soon as the body is consumed in modern Node,
  // so the disconnect signal has to come from the response side.)
  const ac = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) ac.abort();
  });

  let upstream;
  try {
    upstream = await callProvider({
      provider,
      model,
      systemInstructions: typeof systemInstructions === 'string' ? systemInstructions : '',
      userMessage: typeof userMessage === 'string' && userMessage.trim() ? userMessage : 'Generate one new vibe-coding prompt now.',
      temperature,
      stream: !!stream,
      key: cred.key,
      signal: ac.signal,
    });
  } catch (err) {
    if (ac.signal.aborted) return;
    return res.status(502).json({ error: `Could not reach ${PROVIDERS[provider].label}: ${String(err?.message || err)}`, provider });
  }

  // Provider rejected the request → return its error body verbatim.
  if (!upstream.ok) {
    let body = '';
    try {
      body = await upstream.text();
    } catch {
      body = upstream.statusText;
    }
    return res.status(upstream.status).json({ error: body || upstream.statusText, provider, status: upstream.status });
  }

  if (!stream) {
    try {
      const data = await upstream.json();
      const text = extractText(provider, data);
      if (!text) {
        return res.status(502).json({
          error: `Empty response from ${PROVIDERS[provider].label}: ${JSON.stringify(data).slice(0, 2000)}`,
          provider,
        });
      }
      return res.json({ text });
    } catch (err) {
      if (ac.signal.aborted) return;
      return res.status(502).json({ error: String(err?.message || err), provider });
    }
  }

  // ── Streaming: translate provider SSE → simple { delta } SSE ─
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  const send = (obj) => res.write(`data: ${JSON.stringify(obj)}\n\n`);
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      res.write('data: [DONE]\n\n');
      res.end();
    }
  };

  try {
    const decoder = new TextDecoder();
    let buf = '';
    for await (const chunk of upstream.body) {
      buf += decoder.decode(chunk, { stream: true });
      let idx;
      while ((idx = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, idx).trim();
        buf = buf.slice(idx + 1);
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') return finish();
        let json;
        try {
          json = JSON.parse(payload);
        } catch {
          continue;
        }
        const streamErr = extractStreamError(provider, json);
        if (streamErr) {
          send({ error: streamErr });
          return finish();
        }
        const delta = extractDelta(provider, json);
        if (delta) send({ delta });
      }
    }
    finish();
  } catch (err) {
    if (!ac.signal.aborted && !res.writableEnded) {
      send({ error: String(err?.message || err) });
      finish();
    }
  }
});

// ── Operator key management ──────────────────────────────────
app.get('/api/keys', requireAdmin, (_req, res) => {
  const statuses = Object.entries(PROVIDERS).map(([provider, cfg]) => {
    const cred = getKey(provider);
    return {
      provider,
      label: cfg.label,
      envVar: cfg.envKeys[0],
      configured: !!cred,
      source: cred?.source ?? null,
      hint: cred ? keyHint(cred.key) : null,
    };
  });
  res.json({ providers: statuses, adminLocked: !!process.env.ADMIN_TOKEN });
});

app.put('/api/keys/:provider', requireAdmin, (req, res) => {
  const { provider } = req.params;
  if (!PROVIDERS[provider]) return res.status(400).json({ error: `Unknown provider "${provider}".` });
  const key = typeof req.body?.key === 'string' ? req.body.key.trim() : '';
  if (!key) return res.status(400).json({ error: 'Body must include a non-empty "key".' });
  runtimeKeys[provider] = key;
  persistRuntimeKeys();
  res.json({ ok: true, provider, source: 'runtime', hint: keyHint(key) });
});

app.delete('/api/keys/:provider', requireAdmin, (req, res) => {
  const { provider } = req.params;
  if (!PROVIDERS[provider]) return res.status(400).json({ error: `Unknown provider "${provider}".` });
  delete runtimeKeys[provider];
  persistRuntimeKeys();
  if (Object.keys(runtimeKeys).length === 0) {
    try { existsSync(SECRETS_PATH) && unlinkSync(SECRETS_PATH); } catch { /* noop */ }
  }
  const cred = getKey(provider); // env key may still apply
  res.json({ ok: true, provider, configured: !!cred, source: cred?.source ?? null });
});

app.post('/api/keys/:provider/test', requireAdmin, async (req, res) => {
  const { provider } = req.params;
  if (!PROVIDERS[provider]) return res.status(400).json({ error: `Unknown provider "${provider}".` });
  const cred = getKey(provider);
  if (!cred) return res.json({ ok: false, error: `No key configured for ${PROVIDERS[provider].label}.` });
  try {
    const result = await testProvider(provider, cred.key);
    res.json(result);
  } catch (err) {
    res.json({ ok: false, error: String(err?.message || err) });
  }
});

app.get('/api/health', (_req, res) => res.json({ ok: true }));

// Unknown /api routes → JSON 404 (kept above the static catch-all).
app.use('/api', (req, res) => {
  res.status(404).json({ error: `No such endpoint: ${req.method} ${req.originalUrl}` });
});

// ── Serve the built frontend when dist/ exists ───────────────
const distDir = path.join(__dirname, '..', 'dist');
if (existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')));
}

// JSON error handler (bad JSON bodies, etc.)
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  res.status(err.status || 500).json({ error: String(err.message || err) });
});

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  app.listen(PORT, () => {
    const configured = Object.keys(PROVIDERS).filter((p) => getKey(p));
    console.log(`Vibe Code Prompt Generator API on http://localhost:${PORT}`);
    console.log(`Serving frontend: ${existsSync(distDir) ? 'yes (dist/)' : 'no (run `npm run build`, or use `npm run dev`)'}`);
    console.log(`Keys configured: ${configured.length ? configured.join(', ') : 'none yet'}`);
    console.log(`Settings panel auth: ${process.env.ADMIN_TOKEN ? 'ADMIN_TOKEN required' : 'open (set ADMIN_TOKEN to lock)'}`);
  });
}

export default app;
