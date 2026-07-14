import { useState } from 'react';
import { CheckIcon, CopyIcon } from './Icons';
import { copyText } from '../lib/util';

interface Props {
  text: string;
  busy: boolean;
  error: string | null;
  model: string;
  domain: string | null;
  seed: string | null;
}

const HOLES = Array.from({ length: 18 });

export default function OutputReceipt({ text, busy, error, model, domain, seed }: Props) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    const ok = await copyText(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  }

  const hasContent = !!text || busy || !!error;

  return (
    <section className="printer" aria-label="Generated prompt">
      <div className="printer-slot" aria-hidden>
        <span className={`printer-lamp${busy ? ' lit' : ''}`} />
        <span className="printer-slot-line" />
      </div>

      <div className={`receipt${busy ? ' printing' : ''}`}>
        <div className="receipt-holes" aria-hidden>
          {HOLES.map((_, i) => (
            <span key={i} className="hole" />
          ))}
        </div>

        <header className="receipt-head">
          <div className="receipt-title-row">
            <div>
              <p className="receipt-stars" aria-hidden>
                ★ ★ ★
              </p>
              <h2 className="receipt-title">Fresh Prompt</h2>
              <p className="receipt-sub mono">VIBE CODE PROMPT GENERATOR</p>
            </div>
            <button
              type="button"
              className={`copy-btn${copied ? ' copied' : ''}`}
              onClick={handleCopy}
              disabled={!text}
              aria-label="Copy prompt"
            >
              {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
          <div className="receipt-meta mono">
            <span>MODEL&nbsp;&nbsp;{model}</span>
            <span>DOMAIN&nbsp;{domain ?? '—'}</span>
          </div>
        </header>

        <div className="receipt-rule" aria-hidden />

        {error ? (
          <div className="receipt-error mono" role="alert">
            <strong>PRINT ERROR</strong>
            {'\n'}
            {error}
          </div>
        ) : hasContent ? (
          <pre className="receipt-body mono" aria-live="polite">
            {text}
            {busy && <span className="caret" aria-hidden />}
          </pre>
        ) : (
          <div className="receipt-empty">
            <p className="mono">— NO TICKET PRINTED —</p>
            <p>
              Pick a model, set the heat, and press <strong>Generate prompt</strong> to feed the
              machine.
            </p>
          </div>
        )}

        <div className="receipt-rule" aria-hidden />

        <footer className="receipt-foot">
          <div className="barcode" aria-hidden />
          <p className="mono">
            NO. {seed ?? '000000'} · THANK YOU FOR VIBING
          </p>
        </footer>

        <div className="receipt-tear" aria-hidden />
      </div>
    </section>
  );
}
