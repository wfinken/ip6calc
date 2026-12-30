import { useEffect, useState } from 'react';

export function CopyButton({ text, label }) {
  const [status, setStatus] = useState('Copy');

  useEffect(() => {
    if (status === 'Copy') return;
    const timer = setTimeout(() => setStatus('Copy'), 2000);
    return () => clearTimeout(timer);
  }, [status]);

  const copy = () =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(() => setStatus('Copied'), () => setStatus('Failed'));

  return (
    <button type="button" className="copy" onClick={copy}>
      <span aria-live="polite">{status}</span>
      <span className="sr-only"> {label}</span>
    </button>
  );
}
