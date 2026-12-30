import { useState } from 'react';
import { SimpleNote } from './SimpleNote';
import content from '../data/simpleModeContent.json';

const FIELDS = [
  ['version', 'Version', 4],
  ['traffic_class', 'Traffic Class', 8],
  ['flow_label', 'Flow Label', 20],
  ['payload_length', 'Payload Length', 16],
  ['next_header', 'Next Header', 8],
  ['hop_limit', 'Hop Limit', 8],
  ['source_address', 'Source Address', 128],
  ['destination_address', 'Destination Address', 128],
];

export function HeaderVisualizer() {
  const [selected, setSelected] = useState('version');

  return (
    <>
      <p className="intro">Every IPv6 packet starts with the same 40 bytes. Pick a field to see what it does.</p>
      <div className="packet">
        {FIELDS.map(([id, name, bits]) => (
          <button key={id} type="button" className={`field-${bits}`} aria-pressed={selected === id} onClick={() => setSelected(id)}>
            <span>{name}</span>
            <small>{bits} bits</small>
          </button>
        ))}
      </div>
      <div aria-live="polite"><SimpleNote content={content[`header_${selected}`]} /></div>
    </>
  );
}
