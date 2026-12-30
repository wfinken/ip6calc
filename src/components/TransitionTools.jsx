import { useState } from 'react';
import { CopyButton } from './CopyButton';
import { IPv6Address } from '../utils/ipv6';

function attempt(convert) {
  try {
    return { value: convert().canonical };
  } catch (e) {
    return { error: e.message };
  }
}

export function TransitionTools() {
  const [ipv4, setIpv4] = useState('192.0.2.1');
  const [prefix, setPrefix] = useState('fe80::');

  const text = ipv4.trim();
  const nat64 = attempt(() => IPv6Address.createNAT64(text));
  const isatap = attempt(() => IPv6Address.createISATAP(text, prefix.trim()));
  const rows = [
    ['NAT64', '64:ff9b::/96', nat64],
    ['6to4', '2002::/16', attempt(() => IPv6Address.create6to4(text))],
    ['ISATAP', 'Your prefix + 5efe', isatap],
  ];
  const ipv4Error = text ? nat64.error : null;

  return (
    <>
      <p className="intro">See how an IPv4 address is written inside an IPv6 one.</p>
      <div className="fields">
        <label>
          IPv4 address
          <input type="text" value={ipv4} placeholder="192.0.2.1" spellCheck="false" autoComplete="off" aria-invalid={Boolean(ipv4Error)} onChange={(e) => setIpv4(e.target.value)} />
        </label>
        <label>
          ISATAP prefix (optional)
          <input type="text" value={prefix} placeholder="fe80::" spellCheck="false" autoComplete="off" aria-invalid={Boolean(!nat64.error && isatap.error)} onChange={(e) => setPrefix(e.target.value)} />
        </label>
      </div>
      {ipv4Error && <p className="error" role="alert">{ipv4Error}</p>}
      {!nat64.error && (
        <dl>
          {rows.map(([name, hint, { value, error }]) => (
            <div className="row" key={name}>
              <dt>{name}<span className="sub">{hint}</span></dt>
              <dd>{value ? <span className="value">{value}</span> : <span className="error">Check the prefix: {error}</span>}</dd>
              <dd className="row-action">{value && <CopyButton text={value} label={`${name} address`} />}</dd>
            </div>
          ))}
        </dl>
      )}
    </>
  );
}
