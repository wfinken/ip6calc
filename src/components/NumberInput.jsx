import { useState } from 'react';

// Holds what is being typed, so the field can be empty for a moment.
export function NumberInput({ value, min, max, onChange, ...props }) {
  const [draft, setDraft] = useState(null);

  return (
    <input
      {...props}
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
  );
}
