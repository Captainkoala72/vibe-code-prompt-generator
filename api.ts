import { MODEL_GROUPS } from '../lib/models';

interface Props {
  value: string; // "provider::model"
  onChange: (value: string) => void;
}

export default function ModelSelect({ value, onChange }: Props) {
  return (
    <label className="field">
      <span className="field-label">Model</span>
      <div className="select-shell">
        <select value={value} onChange={(e) => onChange(e.target.value)} aria-label="Model">
          {MODEL_GROUPS.map((group) => (
            <optgroup key={group.provider} label={group.label}>
              {group.models.map((m) => (
                <option key={m} value={`${group.provider}::${m}`}>
                  {m}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <span className="select-arrow" aria-hidden>
          ▾
        </span>
      </div>
    </label>
  );
}
