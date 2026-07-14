interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export default function SeedToggle({ checked, onChange }: Props) {
  return (
    <div className="field">
      <span className="field-label">Randomize seed</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch${checked ? ' on' : ''}`}
        onClick={() => onChange(!checked)}
      >
        <span className="switch-knob" aria-hidden />
        <span className="switch-text">{checked ? 'ON' : 'OFF'}</span>
      </button>
      <p className="field-hint">
        Stamps each pull with a fresh seed + two angle words so repeated pulls don't rhyme.
      </p>
    </div>
  );
}
