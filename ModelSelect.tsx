import { useState } from 'react';
import { ChevronIcon } from './Icons';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onReset: () => void;
}

export default function SystemInstructionsPanel({ value, onChange, onReset }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="collapse">
      <button
        type="button"
        className="collapse-head"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span className="field-label">System instructions</span>
        <span className={`collapse-chev${open ? ' open' : ''}`}>
          <ChevronIcon size={14} />
        </span>
      </button>

      {open && (
        <div className="collapse-body">
          <textarea
            className="sys-textarea mono"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={14}
            spellCheck={false}
            aria-label="System instructions"
          />
          <div className="row-between">
            <span className="field-hint">{value.length.toLocaleString()} chars · saved in this browser</span>
            <button type="button" className="ghost-btn" onClick={onReset}>
              Reset to default
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
