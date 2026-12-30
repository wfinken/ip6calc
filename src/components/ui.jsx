import { useId, useState } from 'react';

export function Section({ title, children }) {
  return <section className="section"><h2>{title}</h2>{children}</section>;
}

export function TextField({ label, error, ...props }) {
  const id = useId();
  return (
    <div className="text">
      <label htmlFor={id}>{label}</label>
      <input id={id} type="text" spellCheck="false" autoComplete="off" autoCapitalize="none" aria-invalid={Boolean(error)} aria-describedby={`${id}-error`} {...props} />
      <span id={`${id}-error`} className="error" role="alert">{error}</span>
    </div>
  );
}

// Holds what is being typed, so the field can be empty for a moment.
export function NumberField({ label, value, min, max, onChange }) {
  const [draft, setDraft] = useState(null);
  return (
    <label className="line">
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={draft ?? value}
        onChange={(e) => {
          setDraft(e.target.value);
          const next = Number(e.target.value);
          if (e.target.value !== '' && Number.isInteger(next) && next >= min && next <= max) onChange(next);
        }}
        onBlur={() => setDraft(null)}
      />
    </label>
  );
}

export function Segmented({ label, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend>{label}</legend>
      <div className="segmented">
        {options.map(([id, text]) => (
          <label key={id}>
            <input type="radio" name={name} checked={value === id} onChange={() => onChange(id)} />
            <span>{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Switch({ label, checked, onChange }) {
  return (
    <label className="switch">
      {label}
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

// A result you click to copy.
export function Value({ label, value, copy }) {
  return (
    <button type="button" className="copy-row" onClick={() => copy(value, label)}>
      <span>{label}</span>
      <code>{value}</code>
      <span className="visually-hidden">Copy</span>
    </button>
  );
}

export function Hint({ children }) {
  return children ? <p className="hint">{children}</p> : null;
}
