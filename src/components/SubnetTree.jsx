import { useState } from 'react';
import { childSubnets, nextPrefix } from '../utils/ipv6';

function Node({ address, cidr, onUse }) {
  const [open, setOpen] = useState(false);
  const next = nextPrefix(cidr);
  const name = `${address}/${cidr}`;

  return (
    <li>
      <div className="node">
        {next ? (
          <button type="button" className="node-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
            <span className="node-mark" aria-hidden="true">{open ? '−' : '+'}</span>
            <span className="value">{name}</span>
            <span className="node-hint">{2 ** (next - cidr)} × /{next}</span>
          </button>
        ) : (
          <span className="value node-leaf">{name}</span>
        )}
        <button type="button" className="copy" onClick={() => onUse(address, cidr)}>
          Open<span className="sr-only"> {name} in the calculator</span>
        </button>
      </div>
      {open && (
        <ul>
          {childSubnets(address, cidr).map((child) => <Node key={child.address} {...child} onUse={onUse} />)}
        </ul>
      )}
    </li>
  );
}

export function SubnetTree({ subnet, cidr, setCidr, onUse }) {
  const address = subnet?.startAddress.canonical;

  return (
    <>
      <p className="intro">Split a network into /52, /56 and /64 blocks. Open a block to see what’s inside.</p>
      {!subnet && <p className="empty">Enter a valid address above to plan its subnets.</p>}
      {subnet && cidr >= 64 && (
        <div className="empty">
          <p>A /{cidr} is already as small as this planner goes. Start from something bigger.</p>
          <button type="button" className="button" onClick={() => setCidr(48)}>Use /48</button>
        </div>
      )}
      {subnet && cidr < 64 && (
        <ul className="tree"><Node key={`${address}/${cidr}`} address={address} cidr={cidr} onUse={onUse} /></ul>
      )}
    </>
  );
}
