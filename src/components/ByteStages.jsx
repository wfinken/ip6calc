import { macToEUI64 } from '../utils/ipv6';
import { MAC_STEPS } from '../data/macSteps';

function Byte({ value, tone = '' }) {
  return <span className={`byte ${tone}`}><b key={value}>{value}</b></span>;
}

export function IPv4Stage({ ipv4, method, result }) {
  const octets = ipv4.split('.');
  const bytes = result.expanded.replaceAll(':', '').match(/../g);
  const start = method === '6to4' ? 2 : 12;

  return (
    <div className="byte-stage">
      <div className="bytes octets">{octets.map((octet, i) => <Byte key={i} value={octet} tone={`tone-${i}`} />)}</div>
      <div className="flow" aria-hidden="true">{octets.map((octet, i) => <span key={i}>{Number(octet)} = {bytes[start + i]}</span>)}</div>
      <div className="bytes sixteen">
        {bytes.map((byte, i) => {
          const part = i - start;
          return <Byte key={i} value={byte} tone={part >= 0 && part < 4 ? `tone-${part}` : ''} />;
        })}
      </div>
      <div className="headline small">
        <h1>{result.canonical}</h1>
        <p>The same four numbers, written in hex inside an IPv6 address.</p>
      </div>
    </div>
  );
}

export function MacStage({ mac, step }) {
  const { mac: original, id, address } = macToEUI64(mac);
  const first = step >= 3 ? id[0] : original[0];
  const bits = parseInt(first, 16).toString(2).padStart(8, '0');

  return (
    <div className="byte-stage">
      <div className={`bytes mac step-${step}`}>
        {step === 4 && <Byte value="fe80::" tone="wide" />}
        {[first, original[1], original[2]].map((byte, i) => <Byte key={i} value={byte} tone={step === 0 ? '' : i === 0 && step >= 3 ? 'tone-2' : 'tone-0'} />)}
        {step >= 2 && ['ff', 'fe'].map((byte) => <Byte key={byte} value={byte} tone="tone-1 drop-in" />)}
        {original.slice(3).map((byte, i) => <Byte key={i + 3} value={byte} tone={step === 0 ? '' : 'tone-3'} />)}
      </div>
      {step === 3 && (
        <div className="bit-row">{[...bits].map((bit, i) => <span key={i} className={i === 6 ? 'flipped' : ''}>{bit}</span>)}</div>
      )}
      <div className="headline small" aria-live="polite">
        <h1>{step === 4 ? address.canonical : MAC_STEPS[step][0]}</h1>
        <p>{MAC_STEPS[step][1]}</p>
      </div>
    </div>
  );
}
