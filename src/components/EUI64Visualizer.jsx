import { useState } from 'react';
import { CopyButton } from './CopyButton';
import { SimpleNote } from './SimpleNote';
import { macToEUI64 } from '../utils/ipv6';

const STEPS = [
  ['Start with the MAC address', 'It’s 48 bits long, written as six bytes.'],
  ['Split it in half', 'The first half names the manufacturer. The second half names the device.'],
  ['Insert ff:fe', 'Two fixed bytes go in the middle, which makes it 64 bits long.'],
  ['Flip the 7th bit', 'This is the universal/local bit, in the first byte.'],
  ['Add the prefix', 'Put fe80::/64 in front to get a link-local address.'],
];

const binary = (byte) => parseInt(byte, 16).toString(2).padStart(8, '0');

function Flip({ byte }) {
  const bits = binary(byte);
  return <span>{byte} = {bits.slice(0, 6)}<mark>{bits[6]}</mark>{bits[7]}</span>;
}

export function EUI64Visualizer({ simple }) {
  const [mac, setMac] = useState('00:0c:29:ab:cd:ef');
  const [step, setStep] = useState(0);
  const result = macToEUI64(mac);

  let bytes = [];
  if (result) {
    const [vendor, device] = [result.mac.slice(0, 3), result.mac.slice(3)];
    if (step >= 3) vendor[0] = result.id[0];
    bytes = [
      ...vendor.map((value, i) => ({ value, kind: step >= 3 && i === 0 ? 'new' : step ? 'net' : '' })),
      ...(step >= 2 ? ['ff', 'fe'].map((value) => ({ value, kind: 'new' })) : []),
      ...device.map((value) => ({ value, kind: step ? 'host' : '' })),
    ];
  }

  return (
    <>
      <p className="intro">How a device can build its own IPv6 address from its MAC address, one step at a time.</p>
      <SimpleNote content={simple?.eui64_visualizer} />
      <div className="fields">
        <label>
          MAC address
          <input type="text" value={mac} spellCheck="false" autoComplete="off" aria-invalid={!result} onChange={(e) => setMac(e.target.value)} />
        </label>
      </div>
      {!result && <p className="error" role="alert">A MAC address has 12 hex digits, like 00:0c:29:ab:cd:ef.</p>}
      {result && (
        <div className="stage">
          <div aria-live="polite">
            <h3>{step + 1}. {STEPS[step][0]}</h3>
            <p>{STEPS[step][1]}</p>
          </div>
          <div className={`bytes${step === 1 ? ' halves' : ''}`}>
            {bytes.map(({ value, kind }, i) => <span key={i} className={`byte ${kind}`}>{value}</span>)}
          </div>
          <div className="stage-detail">
            {step === 3 && <><Flip byte={result.mac[0]} /><Flip byte={result.id[0]} /></>}
            {step === 4 && <><span className="value">{result.address.canonical}</span><CopyButton text={result.address.canonical} label="link-local address" /></>}
          </div>
          <div className="stepper">
            <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>Previous</button>
            <span>Step {step + 1} of {STEPS.length}</span>
            <button type="button" className="button" disabled={step === STEPS.length - 1} onClick={() => setStep(step + 1)}>Next</button>
          </div>
        </div>
      )}
    </>
  );
}
