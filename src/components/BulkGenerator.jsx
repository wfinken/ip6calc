import { useMemo, useState } from 'react';
import { CopyButton } from './CopyButton';
import { NumberInput } from './NumberInput';
import { listAddresses } from '../utils/ipv6';

function download(content, type, name) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function BulkGenerator({ ipv6, cidr }) {
  const [count, setCount] = useState(10);
  const list = useMemo(() => (ipv6 ? listAddresses(ipv6.canonical, cidr, count) : []), [ipv6, cidr, count]);
  const file = `ipv6-bulk-${list.length}`;

  return (
    <>
      <p className="intro">A list that counts up from your address, for handing out static addresses.</p>
      <div className="fields">
        <label>
          How many (up to 1,000)
          <NumberInput value={count} min={1} max={1000} onChange={setCount} />
        </label>
      </div>
      {!ipv6 && <p className="empty">Enter a valid address above to list the ones after it.</p>}
      {ipv6 && (
        <>
          {list.length < count && (
            <p className="hint">The /{cidr} ends after {list.length === 1 ? 'this address' : `these ${list.length}`}.</p>
          )}
          <pre className="list" tabIndex={0} aria-label="Address list">{list.join('\n')}</pre>
          <div className="actions">
            <CopyButton text={list.join('\n')} label="list" />
            <button type="button" className="copy" onClick={() => download(`Address\n${list.join('\n')}\n`, 'text/csv', `${file}.csv`)}>Save CSV</button>
            <button type="button" className="copy" onClick={() => download(JSON.stringify(list, null, 2), 'application/json', `${file}.json`)}>Save JSON</button>
          </div>
        </>
      )}
    </>
  );
}
