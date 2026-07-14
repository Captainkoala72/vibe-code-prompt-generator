// Fake OpenAI-compatible endpoint for testing the app with zero real keys.
//
//   Terminal 1: npm run mock
//   Terminal 2: OPENAI_API_KEY=mock OPENAI_BASE_URL=http://localhost:9999 npm run dev:server
//   Terminal 3: npm run dev:client
//
// Then pick any OpenAI model in the UI and hit GENERATE — the receipt
// streams a canned prompt so you can verify the full pipeline.

import http from 'node:http';

const PORT = Number(process.env.MOCK_PORT || 9999);
const DELAY_MS = Number(process.env.MOCK_DELAY_MS || 18);

const SAMPLE = `APP NAME: Moss Ledger
ONE-LINER: A terrarium that grows one pixel-art moss tuft for every task you actually finish.
CATEGORY: productivity

PASTE THIS PROMPT:
Build a single-page web app called "Moss Ledger". Finishing a task plants a procedurally drawn moss tuft in a glass terrarium; abandoned tasks slowly fade to dry lichen.

Core features:
1. Task list with add/complete/abandon, stored in localStorage.
2. Canvas terrarium that renders one unique tuft per completed task using a seeded PRNG.
3. Weekly "growth ring" view summarizing completions as concentric rings.
4. Hover a tuft to see the task it grew from and its completion date.
5. Export the terrarium as a PNG postcard.

Tech & stack hints: Vite + vanilla JS or React, HTML canvas, seedrandom-style PRNG, no backend.
Design & UX notes: Soft botanical palette on warm paper, hand-set serif headings, gentle grow-in animation, empty terrarium shows a single seed packet.
Data & state: tasks[] {id, text, status, seed, completedAt} in localStorage key "moss:tasks".
Stretch goals: rain sound toggle; shareable read-only terrarium link via URL hash.`;

const server = http.createServer((req, res) => {
  let body = '';
  req.on('data', (c) => (body += c));
  req.on('end', () => {
    if (req.url?.includes('/v1/models')) {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ object: 'list', data: [{ id: 'mock-model' }] }));
    }

    let parsed = {};
    try {
      parsed = JSON.parse(body || '{}');
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: { message: 'mock: invalid JSON' } }));
    }

    if (parsed.stream) {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
      const words = SAMPLE.split(/(?<=\s)/);
      let i = 0;
      const timer = setInterval(() => {
        if (i >= words.length) {
          res.write('data: [DONE]\n\n');
          res.end();
          clearInterval(timer);
          return;
        }
        res.write(`data: ${JSON.stringify({ choices: [{ delta: { content: words[i++] } }] })}\n\n`);
      }, DELAY_MS);
      // res 'close' fires on client disconnect or after res.end() —
      // req 'close' fires as soon as the body is consumed, which killed the stream.
      res.on('close', () => clearInterval(timer));
    } else {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ choices: [{ message: { role: 'assistant', content: SAMPLE } }] }));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Mock provider listening on http://localhost:${PORT}`);
  console.log(`Point a provider at it, e.g.  OPENAI_API_KEY=mock OPENAI_BASE_URL=http://localhost:${PORT} npm run dev:server`);
});
