/* ────────────────────────────────────────────────────────────
   Vibe Code Prompt Generator — "capsule machine" design system
   Console: deep ultramarine molded plastic
   Output:  warm thermal-receipt paper
   Accents: coral arcade button, butter highlights
   Type:    Unbounded (display) · Space Grotesk (UI) · IBM Plex Mono (print)
   ──────────────────────────────────────────────────────────── */

:root {
  --indigo-950: #141838;
  --indigo-900: #1c2148;
  --indigo-800: #262c5e;
  --indigo-750: #202659;
  --indigo-700: #333a7a;
  --indigo-line: #3a4180;

  --paper: #f6f1e5;
  --paper-dim: #ede5d1;
  --ink: #2a2318;
  --ink-soft: #6e6350;

  --coral: #ff6b4a;
  --coral-deep: #c74b2e;
  --butter: #ffd65c;
  --mint: #6fe3a5;
  --rose: #ff7a93;
  --print-red: #b2331f;

  --text: #eaecff;
  --muted: #9ba1d6;

  --display: 'Unbounded', system-ui, sans-serif;
  --sans: 'Space Grotesk', system-ui, sans-serif;
  --mono: 'IBM Plex Mono', ui-monospace, 'SF Mono', Menlo, monospace;

  --panel-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 14px 32px rgba(8, 10, 28, 0.45);
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  color-scheme: dark;
}

body {
  margin: 0;
  font-family: var(--sans);
  font-size: 15px;
  color: var(--text);
  background-color: var(--indigo-900);
  background-image:
    radial-gradient(rgba(234, 236, 255, 0.045) 1px, transparent 1.4px),
    radial-gradient(900px 520px at 12% -10%, rgba(255, 107, 74, 0.16), transparent 60%),
    radial-gradient(820px 560px at 106% 112%, rgba(255, 214, 92, 0.12), transparent 55%);
  background-size: 24px 24px, auto, auto;
  min-height: 100vh;
}

button {
  font: inherit;
  cursor: pointer;
}

button:disabled {
  cursor: not-allowed;
}

code {
  font-family: var(--mono);
  font-size: 0.92em;
  color: var(--butter);
}

.mono {
  font-family: var(--mono);
}

.muted {
  color: var(--muted);
}

::selection {
  background: var(--butter);
  color: var(--ink);
}

:focus-visible {
  outline: 2px solid var(--butter);
  outline-offset: 2px;
  border-radius: 4px;
}

/* ── Shell ─────────────────────────────────────────────────── */

.machine {
  max-width: 1180px;
  margin: 0 auto;
  padding: 26px 22px 44px;
}

/* ── Nameplate header ──────────────────────────────────────── */

.nameplate {
  display: flex;
  align-items: center;
  gap: 22px;
  background: var(--indigo-800);
  border: 1px solid rgba(0, 0, 0, 0.5);
  border-radius: 16px;
  box-shadow: var(--panel-shadow);
  padding: 16px 20px;
  margin-bottom: 20px;
}

.nameplate-brand {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
}

.coin {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: radial-gradient(circle at 32% 30%, #ff9678, var(--coral) 58%, var(--coral-deep));
  border: 2px solid var(--indigo-950);
  box-shadow:
    inset 0 0 0 4px rgba(255, 255, 255, 0.18),
    0 4px 10px rgba(255, 107, 74, 0.4);
}

.wordmark {
  font-family: var(--display);
  font-weight: 900;
  font-size: 21px;
  line-height: 1;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  margin: 0;
}

.wordmark-sub {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.34em;
  text-transform: uppercase;
  color: var(--butter);
  margin: 5px 0 0 1px;
}

.nameplate-tag {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
  line-height: 1.5;
  max-width: 380px;
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 11px;
  border: 1px solid var(--indigo-line);
  background: var(--indigo-750);
  color: var(--text);
  transition: background 0.15s, transform 0.15s;
  flex-shrink: 0;
}

.icon-btn:hover {
  background: var(--indigo-700);
}

.icon-btn.gear {
  margin-left: auto;
}

.icon-btn.gear:hover {
  transform: rotate(30deg);
}

/* ── Main grid ─────────────────────────────────────────────── */

.deck-grid {
  display: grid;
  grid-template-columns: 355px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

/* ── Control deck ──────────────────────────────────────────── */

.deck {
  background: var(--indigo-800);
  border: 1px solid rgba(0, 0, 0, 0.5);
  border-radius: 16px;
  box-shadow: var(--panel-shadow);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.plate-label {
  font-family: var(--display);
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--butter);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

.plate-label::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--indigo-line), transparent);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--muted);
}

.field-hint {
  margin: 0;
  font-size: 12px;
  line-height: 1.55;
  color: var(--muted);
  opacity: 0.85;
}

.row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

/* Model select */

.select-shell {
  position: relative;
}

.select-shell select {
  width: 100%;
  appearance: none;
  -webkit-appearance: none;
  font-family: var(--mono);
  font-size: 13px;
  color: var(--text);
  background: var(--indigo-950);
  border: 1px solid var(--indigo-line);
  border-radius: 10px;
  padding: 11px 38px 11px 13px;
  cursor: pointer;
}

.select-shell select:hover {
  border-color: #4c549e;
}

.select-arrow {
  position: absolute;
  right: 13px;
  top: 50%;
  transform: translateY(-52%);
  color: var(--butter);
  pointer-events: none;
  font-size: 13px;
}

/* Collapsible system instructions */

.collapse {
  border: 1px dashed var(--indigo-line);
  border-radius: 12px;
  overflow: hidden;
}

.collapse-head {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: transparent;
  border: none;
  color: var(--text);
  padding: 12px 14px;
  text-align: left;
}

.collapse-head:hover {
  background: rgba(255, 255, 255, 0.03);
}

.collapse-chev {
  display: inline-flex;
  color: var(--muted);
  transition: transform 0.18s;
}

.collapse-chev.open {
  transform: rotate(180deg);
}

.collapse-body {
  padding: 2px 14px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sys-textarea {
  width: 100%;
  min-height: 220px;
  resize: vertical;
  background: #171b3f;
  color: var(--text);
  border: 1px solid var(--indigo-line);
  border-radius: 10px;
  padding: 12px;
  font-size: 12.5px;
  line-height: 1.6;
}

/* Temperature fader */

.fader-readout {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--butter);
  background: var(--indigo-950);
  border: 1px solid var(--indigo-line);
  border-radius: 7px;
  padding: 4px 8px;
}

.fader {
  appearance: none;
  -webkit-appearance: none;
  width: 100%;
  height: 12px;
  border-radius: 999px;
  border: 1px solid var(--indigo-950);
  background: linear-gradient(
    to right,
    var(--butter) 0,
    var(--coral) var(--fill, 60%),
    #262b58 var(--fill, 60%)
  );
  outline-offset: 4px;
}

.fader::-webkit-slider-thumb {
  appearance: none;
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--paper);
  border: 2px solid var(--indigo-950);
  box-shadow: 0 3px 0 var(--indigo-950);
  cursor: grab;
}

.fader::-moz-range-thumb {
  width: 22px;
  height: 22px;
  border-radius: 7px;
  background: var(--paper);
  border: 2px solid var(--indigo-950);
  box-shadow: 0 3px 0 var(--indigo-950);
  cursor: grab;
}

.fader:active::-webkit-slider-thumb {
  cursor: grabbing;
}

.fader-ticks {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--muted);
  padding: 0 3px;
}

/* Seed switch */

.switch {
  position: relative;
  width: 88px;
  height: 34px;
  border-radius: 999px;
  border: 1px solid var(--indigo-950);
  background: #262b58;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 12px;
  transition: background 0.18s;
}

.switch-knob {
  position: absolute;
  left: 4px;
  top: 3px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--paper);
  border: 2px solid var(--indigo-950);
  transition: left 0.18s;
}

.switch-text {
  font-family: var(--mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--muted);
}

.switch.on {
  background: var(--butter);
  justify-content: flex-start;
}

.switch.on .switch-knob {
  left: calc(100% - 30px);
}

.switch.on .switch-text {
  color: #4a3a05;
}

/* Generate button — the arcade press */

.generate-btn {
  border: none;
  background: transparent;
  padding: 0;
  margin-top: 4px;
}

.generate-btn-face {
  display: block;
  width: 100%;
  padding: 18px 16px;
  border-radius: 14px;
  border: 2px solid var(--indigo-950);
  background: var(--coral);
  color: #2a0e05;
  font-family: var(--display);
  font-weight: 700;
  font-size: 14px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-align: center;
  box-shadow:
    0 6px 0 var(--coral-deep),
    0 14px 26px rgba(255, 107, 74, 0.35);
  transition: transform 0.08s, box-shadow 0.08s;
}

.generate-btn:hover:not(:disabled) .generate-btn-face {
  transform: translateY(-1px);
  box-shadow:
    0 7px 0 var(--coral-deep),
    0 16px 30px rgba(255, 107, 74, 0.42);
}

.generate-btn:active:not(:disabled) .generate-btn-face {
  transform: translateY(4px);
  box-shadow:
    0 2px 0 var(--coral-deep),
    0 8px 16px rgba(255, 107, 74, 0.3);
}

.generate-btn.busy .generate-btn-face {
  background-image: repeating-linear-gradient(
    -45deg,
    rgba(0, 0, 0, 0.1) 0 14px,
    transparent 14px 28px
  );
  background-size: 40px 40px;
  animation: crawl 0.9s linear infinite;
  transform: translateY(4px);
  box-shadow: 0 2px 0 var(--coral-deep);
  cursor: progress;
}

@keyframes crawl {
  to {
    background-position: 40px 0;
  }
}

.deck-note {
  margin: 0;
  text-align: center;
  font-size: 9.5px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  opacity: 0.75;
}

/* ── Printer + receipt (signature element) ─────────────────── */

.printer {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.printer-slot {
  height: 28px;
  border-radius: 12px;
  background: #10132e;
  border: 1px solid rgba(0, 0, 0, 0.6);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.6), inset 0 -1px 0 rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px;
  margin: 0 8px 12px;
}

.printer-lamp {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #3a4180;
  flex-shrink: 0;
  transition: background 0.2s;
}

.printer-lamp.lit {
  background: var(--mint);
  box-shadow: 0 0 10px var(--mint);
  animation: lamp 0.9s ease-in-out infinite;
}

@keyframes lamp {
  50% {
    opacity: 0.45;
  }
}

.printer-slot-line {
  flex: 1;
  height: 4px;
  border-radius: 999px;
  background: #060818;
}

.receipt {
  position: relative;
  background-color: var(--paper);
  background-image: repeating-linear-gradient(
    0deg,
    transparent 0 27px,
    rgba(42, 35, 24, 0.03) 27px 28px
  );
  color: var(--ink);
  border-radius: 3px 3px 0 0;
  box-shadow: 0 22px 44px rgba(6, 8, 24, 0.5);
  padding: 14px 24px 0;
}

.receipt.printing {
  animation: feed 1.4s ease-in-out infinite;
}

@keyframes feed {
  50% {
    transform: translateY(1.5px);
  }
}

.receipt-holes {
  display: flex;
  justify-content: space-between;
  margin: 0 -6px 12px;
}

.hole {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--indigo-900);
  box-shadow: inset 0 1.5px 2px rgba(0, 0, 0, 0.55);
}

.receipt-title-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.receipt-stars {
  margin: 0 0 4px;
  color: var(--coral);
  font-size: 10px;
  letter-spacing: 0.45em;
}

.receipt-title {
  margin: 0;
  font-family: var(--display);
  font-weight: 700;
  font-size: 21px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.receipt-sub {
  margin: 6px 0 0;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.26em;
  color: var(--ink-soft);
}

.copy-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: var(--mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ink);
  background: transparent;
  border: 1.5px solid var(--ink);
  border-radius: 9px;
  padding: 8px 13px;
  flex-shrink: 0;
  transition: background 0.15s, color 0.15s;
}

.copy-btn:hover:not(:disabled) {
  background: var(--ink);
  color: var(--paper);
}

.copy-btn.copied {
  background: #2f7a4f;
  border-color: #2f7a4f;
  color: var(--paper);
}

.copy-btn:disabled {
  opacity: 0.35;
}

.receipt-meta {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: 12px;
  font-size: 10.5px;
  font-weight: 500;
  letter-spacing: 0.08em;
  color: var(--ink-soft);
  text-transform: uppercase;
  word-break: break-word;
}

.receipt-rule {
  border-top: 2px dashed rgba(42, 35, 24, 0.3);
  margin: 14px -24px;
}

.receipt-body {
  margin: 0;
  padding: 0 0 6px;
  min-height: 280px;
  font-size: 13px;
  line-height: 1.7;
  white-space: pre-wrap;
  word-break: break-word;
}

.caret {
  display: inline-block;
  width: 9px;
  height: 15px;
  margin-left: 3px;
  vertical-align: -2px;
  background: var(--ink);
  animation: blink 1s steps(2, start) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}

.receipt-empty {
  min-height: 280px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  text-align: center;
  color: var(--ink-soft);
  padding: 30px 16px;
}

.receipt-empty .mono {
  font-size: 11px;
  letter-spacing: 0.22em;
}

.receipt-empty p {
  margin: 0;
  max-width: 380px;
  line-height: 1.6;
}

.receipt-empty strong {
  color: var(--ink);
}

.receipt-error {
  margin: 2px 0 10px;
  padding: 14px 16px;
  min-height: 120px;
  max-height: 340px;
  overflow: auto;
  color: var(--print-red);
  border: 2px solid var(--print-red);
  border-radius: 6px;
  font-size: 12px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
}

.receipt-error strong {
  display: block;
  letter-spacing: 0.2em;
  margin-bottom: 6px;
}

.receipt-foot {
  padding: 2px 0 18px;
  text-align: center;
}

.receipt-foot p {
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.2em;
  color: var(--ink-soft);
}

.barcode {
  height: 36px;
  width: min(76%, 420px);
  margin: 0 auto 10px;
  background: repeating-linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 5px,
    var(--ink) 5px 6px,
    transparent 6px 11px,
    var(--ink) 11px 14px,
    transparent 14px 17px,
    var(--ink) 17px 18px,
    transparent 18px 22px
  );
  opacity: 0.85;
}

.receipt-tear {
  height: 9px;
  margin: 0 -24px;
  background: conic-gradient(from 315deg at 50% 100%, var(--paper) 0 90deg, transparent 90deg);
  background-size: 18px 9px;
  background-repeat: repeat-x;
  filter: drop-shadow(0 10px 14px rgba(6, 8, 24, 0.35));
}

/* ── Ticket spool (history) ────────────────────────────────── */

.spool {
  margin-top: 26px;
}

.spool-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 12px;
}

.spool-head .mono {
  font-size: 10.5px;
  letter-spacing: 0.12em;
}

.spool-empty {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
  border: 1px dashed var(--indigo-line);
  border-radius: 12px;
  padding: 18px;
}

.spool-strip {
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding: 4px 2px 16px;
  scrollbar-width: thin;
  scrollbar-color: var(--indigo-line) transparent;
}

.ticket {
  position: relative;
  flex: 0 0 auto;
  width: 224px;
  background: var(--paper-dim);
  color: var(--ink);
  border: 1px solid rgba(0, 0, 0, 0.25);
  border-radius: 10px;
  padding: 14px 20px 12px;
  box-shadow: 0 8px 18px rgba(6, 8, 24, 0.4);
  cursor: pointer;
  transition: transform 0.14s, box-shadow 0.14s;
}

.ticket:hover {
  transform: translateY(-3px) rotate(-0.7deg);
  box-shadow: 0 12px 24px rgba(6, 8, 24, 0.5);
}

.ticket-notch {
  position: absolute;
  top: 50%;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--indigo-900);
  box-shadow: inset 0 2px 3px rgba(0, 0, 0, 0.5);
  transform: translateY(-50%);
}

.ticket-notch.left {
  left: -7px;
}

.ticket-notch.right {
  right: -7px;
}

.ticket-no {
  margin: 0;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.18em;
  color: var(--ink-soft);
}

.ticket-title {
  margin: 7px 0 8px;
  font-size: 14.5px;
  font-weight: 700;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  padding-right: 34px;
}

.ticket-meta {
  margin: 0;
  font-size: 10px;
  line-height: 1.6;
  color: var(--ink-soft);
  word-break: break-word;
}

.ticket-actions {
  position: absolute;
  top: 10px;
  right: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  opacity: 0.6;
  transition: opacity 0.15s;
}

.ticket:hover .ticket-actions,
.ticket:focus-within .ticket-actions {
  opacity: 1;
}

.ticket-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 27px;
  height: 27px;
  border-radius: 7px;
  border: 1px solid rgba(42, 35, 24, 0.4);
  background: var(--paper);
  color: var(--ink);
  transition: background 0.15s, color 0.15s;
}

.ticket-btn:hover {
  background: var(--ink);
  color: var(--paper);
}

.ticket-btn.danger:hover {
  background: var(--print-red);
  border-color: var(--print-red);
}

/* ── Baseboard ─────────────────────────────────────────────── */

.baseboard {
  display: flex;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  margin-top: 28px;
  font-size: 9.5px;
  letter-spacing: 0.16em;
  color: var(--muted);
  opacity: 0.75;
}

/* ── Service panel (operator settings) ─────────────────────── */

.panel-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(8, 10, 28, 0.62);
  backdrop-filter: blur(3px);
  display: flex;
  justify-content: flex-end;
}

.service-panel {
  width: min(450px, 94vw);
  height: 100%;
  overflow-y: auto;
  background: #1a1f4b;
  border-left: 1px solid var(--indigo-line);
  box-shadow: -18px 0 44px rgba(6, 8, 24, 0.55);
  animation: slide-in 0.22s ease-out;
}

@keyframes slide-in {
  from {
    transform: translateX(30px);
    opacity: 0;
  }
}

.panel-stripe {
  height: 10px;
  background: repeating-linear-gradient(
    45deg,
    var(--butter) 0 14px,
    var(--indigo-950) 14px 28px
  );
}

.panel-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  padding: 20px 20px 14px;
}

.panel-title {
  margin: 0;
  font-family: var(--display);
  font-weight: 700;
  font-size: 15px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.panel-sub {
  margin: 6px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.panel-body {
  padding: 4px 20px 30px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.text-input {
  width: 100%;
  background: #12163a;
  color: var(--text);
  border: 1px solid var(--indigo-line);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 12.5px;
}

.text-input::placeholder {
  color: #6a71a8;
}

.key-row {
  background: var(--indigo-750);
  border: 1px solid #303768;
  border-radius: 12px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.status-pill {
  font-family: var(--mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  padding: 4px 9px;
  border-radius: 999px;
  border: 1px solid var(--indigo-line);
  color: var(--muted);
  white-space: nowrap;
}

.status-pill.ok {
  background: var(--mint);
  border-color: var(--mint);
  color: #0b2e1c;
}

.key-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.key-controls .text-input {
  flex: 1 1 150px;
  width: auto;
}

.ghost-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--text);
  background: transparent;
  border: 1px solid #454d8f;
  border-radius: 9px;
  padding: 8px 12px;
  transition: background 0.15s;
}

.ghost-btn:hover:not(:disabled) {
  background: #303768;
}

.ghost-btn:disabled {
  opacity: 0.4;
}

.ghost-btn.danger:hover:not(:disabled) {
  background: var(--print-red);
  border-color: var(--print-red);
}

.key-msg {
  margin: 0;
  font-size: 11px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 130px;
  overflow: auto;
}

.key-msg.ok {
  color: var(--mint);
}

.key-msg.bad {
  color: var(--rose);
}

.panel-error {
  border: 1px solid var(--rose);
  color: var(--rose);
  border-radius: 10px;
  padding: 12px;
  font-size: 11.5px;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  gap: 10px;
  word-break: break-word;
}

.panel-foot {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.65;
  color: var(--muted);
}

/* ── Responsive ────────────────────────────────────────────── */

@media (max-width: 980px) {
  .deck-grid {
    grid-template-columns: 1fr;
  }

  .nameplate {
    flex-wrap: wrap;
    gap: 14px;
  }

  .nameplate-tag {
    order: 3;
    flex-basis: 100%;
    max-width: none;
  }
}

@media (max-width: 560px) {
  .machine {
    padding: 16px 12px 36px;
  }

  .wordmark {
    font-size: 17px;
  }

  .receipt {
    padding: 12px 16px 0;
  }

  .receipt-rule,
  .receipt-tear {
    margin-left: -16px;
    margin-right: -16px;
  }

  .receipt-title {
    font-size: 17px;
  }

  .ticket {
    width: 196px;
  }
}

/* ── Reduced motion ────────────────────────────────────────── */

@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
