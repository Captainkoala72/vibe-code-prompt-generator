# Vibe Code Prompt Generator

Slot-machine ideas, ready to paste into Claude, Google AI Studio, or Lovable. Pick a model, pull the lever, and a fresh app idea + build-ready prompt prints onto the receipt.

- **Frontend:** Vite + React + TypeScript (no SDKs, plain `fetch`)
- **Backend:** small Express proxy — API keys live **server-side only**, shared across all visitors
- **Providers:** OpenAI, Gemini, Anthropic, Grok (xAI), DeepSeek — all streamed as SSE

---

## Quick start

```bash
npm install
cp .env.example .env     # add whichever provider keys you have
npm run dev              # Express API on :8787 + Vite on :5173
```

Open http://localhost:5173.

Production build (one port, Express serves both the app and `/api`):

```bash
npm run build
npm start                # http://localhost:8787
```

### Demo without any keys

A mock OpenAI-compatible provider is included so you can verify the whole pipeline first:

```bash
# terminal 1
npm run mock

# terminal 2 (mac/linux)
OPENAI_API_KEY=mock OPENAI_BASE_URL=http://localhost:9999 npm run dev
```

Pick any OpenAI model in the UI and hit **Generate** — a canned prompt streams onto the receipt.
(On Windows PowerShell: `$env:OPENAI_API_KEY="mock"; $env:OPENAI_BASE_URL="http://localhost:9999"; npm run dev`.)

---

## Environment variables

| Variable | Purpose |
| --- | --- |
| `OPENAI_API_KEY` | OpenAI key |
| `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) | Gemini key |
| `ANTHROPIC_API_KEY` | Anthropic key |
| `XAI_API_KEY` (or `GROK_API_KEY`) | Grok / xAI key |
| `DEEPSEEK_API_KEY` | DeepSeek key |
| `ADMIN_TOKEN` | If set, the settings panel + key endpoints require this token (`x-admin-token` header). **Set this in production.** |
| `RATE_LIMIT_PER_MIN` | Generations per minute per IP (default `20`, `0` disables) |
| `ALLOWED_ORIGINS` | Comma-separated CORS allowlist — only needed if the frontend is hosted separately from this server |
| `PORT` | Server port (default `8787`; Cloud Run sets this automatically) |
| `*_BASE_URL` | Optional per-provider base URL overrides (proxies, mocks) |

Keys can also be added/removed at runtime from the **service panel** (gear icon). Runtime keys are stored in `server/secrets.local.json` (gitignored, `0600`) and override env keys. The browser only ever sees *configured / not configured* plus the last 4 characters — full keys never leave the server.

---

## Editing the model list

The selector is populated from [`src/lib/models.ts`](src/lib/models.ts). Model IDs are treated as plain strings and passed straight through to each provider's API as the `model` parameter — no validation — so when providers rename or ship new models, just edit that one file.

Default system instructions live in [`src/lib/defaults.ts`](src/lib/defaults.ts); users can edit them in the UI (persisted to `localStorage`, with a reset button).

---

## How generation stays varied

- **Domain rotation:** a shuffled "bag" of 14 idea domains (productivity, games, creative tools, social, utilities, AI-native, niche tools, …) is drawn down and reshuffled, so consecutive pulls never share a domain and the mix stays balanced over time.
- **Randomize seed** (toggle): stamps each request with a fresh seed + two random "angle words".
- The last 5 generated app names are sent as "do not repeat" context.
- Temperature is passed through (clamped to each provider's max; Anthropic caps at 1.0).

---

## API contract

`POST /api/generate`

```json
{
  "provider": "anthropic",
  "model": "claude-sonnet-5",
  "systemInstructions": "…",
  "userMessage": "…",
  "temperature": 0.9,
  "stream": true
}
```

- `stream: true` → SSE, each event is `data: {"delta":"…"}` and ends with `data: [DONE]`. Mid-stream provider errors arrive as `data: {"error":"…"}`.
- `stream: false` (or omitted) → `{ "text": "…" }`.
- Failures return the **provider's error body verbatim** as `{ "error": "…", "status": … }` so key/model-name issues are easy to debug.

Operator endpoints (all require `x-admin-token` when `ADMIN_TOKEN` is set):

- `GET /api/keys` — configured status per provider (never the key itself)
- `PUT /api/keys/:provider` — `{ "key": "…" }` set a runtime key
- `DELETE /api/keys/:provider` — remove a runtime key
- `POST /api/keys/:provider/test` — live connectivity check against the provider's list-models endpoint

Routing per provider: OpenAI → `api.openai.com/v1/chat/completions`, Gemini → `generativelanguage.googleapis.com` (`:generateContent` / `:streamGenerateContent?alt=sse`), Anthropic → `api.anthropic.com/v1/messages`, Grok → `api.x.ai/v1/chat/completions`, DeepSeek → `api.deepseek.com/v1/chat/completions`.

---

## Deploying

### GitHub → Google AI Studio

1. Push this folder to a GitHub repo and import it in AI Studio (Build → import from GitHub). It's a standard Vite + React + TS project, so the frontend runs as-is.
2. AI Studio's preview hosts the **frontend only** — the Express proxy (where your keys live) needs to run somewhere with server-side secrets. Two clean options:
   - **Cloud Run:** deploy this whole repo (`npm run build` then `npm start`; it respects `PORT`). One service serves both the app and `/api`.
   - **Firebase (your plan):** host the frontend on Firebase Hosting and run the proxy as a Function — see below. Set keys with `firebase functions:secrets:set ANTHROPIC_API_KEY` etc.
3. If the frontend and backend live on different origins, set `VITE_API_BASE` at build time to your backend URL (e.g. `VITE_API_BASE=https://your-api.a.run.app npm run build`) and add the frontend origin to `ALLOWED_ORIGINS` on the server.

Never put provider keys in `VITE_*` variables — anything prefixed `VITE_` is bundled into the client.

### Firebase Functions adapter

The Express app is exported, so a function wrapper is three lines:

```js
// functions/index.js
import { onRequest } from 'firebase-functions/v2/https';
import app from './server/index.mjs'; // copy the server/ folder into functions/

export const api = onRequest({ secrets: ['ANTHROPIC_API_KEY', 'OPENAI_API_KEY' /* … */] }, app);
```

Then rewrite `/api/**` to the `api` function in `firebase.json`. Note: on Functions the filesystem is read-only, so runtime keys from the settings panel won't persist across cold starts — prefer secrets there and use the panel just for testing connectivity.

---

## Security notes

- Keys are operator-owned and **shared by all visitors by design** — the `/api/generate` proxy is intentionally public. The per-IP rate limit (`RATE_LIMIT_PER_MIN`) is your throttle; tighten it if a deployment gets traffic.
- Set `ADMIN_TOKEN` in any real deployment so strangers can't rewrite your keys or run connectivity tests.
- User preferences (model, instructions, temperature, seed toggle, history) live in `localStorage` only.
