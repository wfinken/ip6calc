import { useMemo, useState } from 'react';
import { Hint, NumberField, Section } from './ui';
import { listAddresses } from '../utils/ipv6';

function download(content, type, name) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ListSection({ address, cidr, copy }) {
  const [count, setCount] = useState(10);
  const list = useMemo(() => listAddresses(address, cidr, count), [address, cidr, count]);
  const text = list.join('\n');

  return (
    <Section title="List addresses">
      <NumberField label="How many (up to 1,000)" value={count} min={1} max={1000} onChange={setCount} />
      <pre className="list" tabIndex={0} aria-label="Address list">{text}</pre>
      {list.length < count && <Hint>The /{cidr} ends there.</Hint>}
      <div className="buttons">
        <button type="button" className="button" onClick={() => copy(text, 'List')}>Copy</button>
        <button type="button" className="button" onClick={() => download(`Address\n${text}\n`, 'text/csv', `ipv6-${list.length}.csv`)}>CSV</button>
        <button type="button" className="button" onClick={() => download(JSON.stringify(list, null, 2), 'application/json', `ipv6-${list.length}.json`)}>JSON</button>
      </div>
    </Section>
  );
}
