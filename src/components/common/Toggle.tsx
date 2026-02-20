interface ToggleProps {
  checked: boolean;
  onChange: (value: boolean) => void;
  label?: string;
}

export default function Toggle({ checked, onChange, label }: ToggleProps) {
  return (
    <label className="flex items-center gap-3 cursor-pointer select-none">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className="relative inline-flex items-center shrink-0 transition-colors duration-200"
        style={{
          width: 44,
          height: 24,
          borderRadius: 12,
          border: 'none',
          cursor: 'pointer',
          backgroundColor: checked ? 'var(--accent-blue)' : 'var(--bg-tertiary)',
        }}
      >
        <span
          className="block rounded-full bg-white transition-transform duration-200 shadow"
          style={{
            width: 18,
            height: 18,
            transform: checked ? 'translateX(23px)' : 'translateX(3px)',
          }}
        />
      </button>
      {label && <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{label}</span>}
    </label>
  );
}
