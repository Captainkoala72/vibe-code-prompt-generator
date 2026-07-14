import { useEffect, useRef, useState } from 'react';
import ModelSelect from './components/ModelSelect';
import SystemInstructionsPanel from './components/SystemInstructionsPanel';
import TemperatureFader from './components/TemperatureFader';
import SeedToggle from './components/SeedToggle';
import OutputReceipt from './components/OutputReceipt';
import TicketSpool from './components/TicketSpool';
import ServicePanel from './components/ServicePanel';
import { GearIcon } from './components/Icons';
import { generatePrompt } from './lib/api';
import { DEFAULT_SELECTION } from './lib/models';
import {
  DEFAULT_SYSTEM_INSTRUCTIONS,
  buildUserMessage,
  makeSeed,
  nextDomain,
  pickAngles,
} from './lib/defaults';
import { load, save, uid } from './lib/util';
import type { HistoryItem } from './types';

function extractTitle(text: string): string {
  const named = text.match(/^APP NAME:\s*(.+)$/m);
  if (named?.[1]) return named[1].trim().slice(0, 60);
  const firstLine = text
    .split('\n')
    .map((l) => l.trim())
    .find(Boolean);
  return firstLine ? firstLine.slice(0, 60) : 'Untitled prompt';
}

export default function App() {
  const [selection, setSelection] = useState<string>(() => load('vpg:model', DEFAULT_SELECTION));
  const [systemInstructions, setSystemInstructions] = useState<string>(() =>
    load('vpg:sys', DEFAULT_SYSTEM_INSTRUCTIONS),
  );
  const [temperature, setTemperature] = useState<number>(() => load('vpg:temp', 0.9));
  const [randomize, setRandomize] = useState<boolean>(() => load('vpg:seedToggle', true));
  const [history, setHistory] = useState<HistoryItem[]>(() => load('vpg:history', []));

  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [domain, setDomain] = useState<string | null>(null);
  const [seed, setSeed] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => save('vpg:model', selection), [selection]);
  useEffect(() => save('vpg:sys', systemInstructions), [systemInstructions]);
  useEffect(() => save('vpg:temp', temperature), [temperature]);
  useEffect(() => save('vpg:seedToggle', randomize), [randomize]);
  useEffect(() => save('vpg:history', history), [history]);

  const [provider, model] = selection.split('::');

  async function handleGenerate() {
    if (busy) return;
    setError(null);
    setOutput('');
    setBusy(true);

    const pulledDomain = nextDomain();
    setDomain(pulledDomain);
    const pulledSeed = randomize ? makeSeed() : null;
    setSeed(pulledSeed);

    const recent = history
      .slice(0, 5)
      .map((h) => h.title)
      .filter((t) => t && t !== 'Untitled prompt');

    const userMessage = buildUserMessage({
      domain: pulledDomain,
      seed: pulledSeed,
      angles: pulledSeed ? pickAngles(2) : [],
      recent,
    });

    const ac = new AbortController();
    abortRef.current = ac;

    try {
      const text = await generatePrompt(
        { provider, model, systemInstructions, userMessage, temperature },
        (full) => setOutput(full),
        ac.signal,
      );
      setOutput(text);
      if (text.trim()) {
        const item: HistoryItem = {
          id: uid(),
          title: extractTitle(text),
          text,
          provider,
          model,
          domain: pulledDomain,
          seed: pulledSeed,
          ts: Date.now(),
        };
        setHistory((h) => [item, ...h].slice(0, 10));
      } else {
        setError('The model returned an empty response. Try again or switch models.');
      }
    } catch (err) {
      if (!ac.signal.aborted) {
        setError(String((err as Error).message || err));
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  }

  function handleSelectTicket(item: HistoryItem) {
    setOutput(item.text);
    setError(null);
    setDomain(item.domain);
    setSeed(item.seed);
  }

  function handleDeleteTicket(id: string) {
    setHistory((h) => h.filter((item) => item.id !== id));
  }

  return (
    <div className="machine">
      <header className="nameplate">
        <div className="nameplate-brand">
          <span className="coin" aria-hidden />
          <div>
            <h1 className="wordmark">Vibe Code</h1>
            <p className="wordmark-sub">Prompt Generator</p>
          </div>
        </div>
        <p className="nameplate-tag">
          Slot-machine ideas, ready to paste into Claude, AI Studio, or Lovable.
        </p>
        <button
          type="button"
          className="icon-btn gear"
          onClick={() => setSettingsOpen(true)}
          aria-label="Open operator settings"
          title="Operator service panel"
        >
          <GearIcon size={18} />
        </button>
      </header>

      <main className="deck-grid">
        <section className="deck" aria-label="Controls">
          <h3 className="plate-label">Control deck</h3>

          <ModelSelect value={selection} onChange={setSelection} />

          <SystemInstructionsPanel
            value={systemInstructions}
            onChange={setSystemInstructions}
            onReset={() => setSystemInstructions(DEFAULT_SYSTEM_INSTRUCTIONS)}
          />

          <TemperatureFader value={temperature} onChange={setTemperature} />

          <SeedToggle checked={randomize} onChange={setRandomize} />

          <button
            type="button"
            className={`generate-btn${busy ? ' busy' : ''}`}
            onClick={handleGenerate}
            disabled={busy}
          >
            <span className="generate-btn-face">{busy ? 'Printing…' : 'Generate prompt'}</span>
          </button>

          <p className="deck-note mono">
            Domain rotates every pull · keys stay server-side
          </p>
        </section>

        <OutputReceipt
          text={output}
          busy={busy}
          error={error}
          model={model}
          domain={domain}
          seed={seed}
        />
      </main>

      <TicketSpool items={history} onSelect={handleSelectTicket} onDelete={handleDeleteTicket} />

      <footer className="baseboard mono">
        <span>MODEL IDS PASS THROUGH VERBATIM — EDIT src/lib/models.ts</span>
        <span>NO KEYS IN THE BROWSER</span>
      </footer>

      <ServicePanel open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}
