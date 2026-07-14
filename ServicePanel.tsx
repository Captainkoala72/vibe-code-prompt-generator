interface Props {
  value: number;
  onChange: (value: number) => void;
}

function heatLabel(t: number): string {
  if (t < 0.3) return 'PRECISE';
  if (t < 0.65) return 'BALANCED';
  if (t < 0.95) return 'SPICY';
  if (t < 1.25) return 'FERAL';
  return 'CHAOS';
}

export default function TemperatureFader({ value, onChange }: Props) {
  const pct = (value / 1.5) * 100;
  return (
    <div className="field">
      <div className="row-between">
        <span className="field-label">Temperature</span>
        <span className="fader-readout mono">
          {value.toFixed(2)} · {heatLabel(value)}
        </span>
      </div>
      <input
        className="fader"
        type="range"
        min={0}
        max={1.5}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${pct}%` }}
        aria-label="Temperature"
      />
      <div className="fader-ticks mono" aria-hidden>
        <span>0</span>
        <span>0.5</span>
        <span>1.0</span>
        <span>1.5</span>
      </div>
      <p className="field-hint">Anthropic models cap at 1.00 (clamped server-side).</p>
    </div>
  );
}
