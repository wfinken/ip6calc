import { useState } from 'react';
import { IPv6Address, IPv6Subnet, childSubnets, nextPrefix } from '../utils/ipv6';

const PARENTS = [0, 16, 32, 48, 52, 56, 60];

export function SubnetStage({ ipv6, subnet, cidr, open, setCidr }) {
  const [origin, setOrigin] = useState('50% 50%');
  const [hovered, setHovered] = useState(null);

  const next = nextPrefix(cidr);
  const network = subnet.startAddress.canonical;
  const blocks = childSubnets(network, cidr);
  const columns = 2 ** Math.ceil(((next ?? cidr) - cidr) / 2);
  const group = Math.floor(((next ?? 64) - 1) / 16);
  const here = next && new IPv6Subnet(ipv6.canonical, next).startAddress.canonical;

  const zoom = (block, index) => {
    const rows = blocks.length / columns;
    const at = (i, n) => (n === 1 ? 50 : (i / (n - 1)) * 100);
    setOrigin(`${at(index % columns, columns)}% ${at(Math.floor(index / columns), rows)}%`);
    setHovered(null);
    // Keep the typed address if it's inside the block.
    open(block.address === here ? ipv6.canonical : block.address, block.cidr);
  };

  const onKeyDown = (e) => {
    const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns }[e.key];
    if (!move) return;
    e.preventDefault();
    const cells = [...e.currentTarget.children];
    cells[cells.indexOf(document.activeElement) + move]?.focus();
  };

  return (
    <div className="subnet-stage">
      <nav className="trail" aria-label="Zoom out">
        {PARENTS.filter((size) => size < cidr).slice(-4).map((size) => (
          <button key={size} type="button" onClick={() => { setOrigin('50% 50%'); setCidr(size); }}>/{size}</button>
        ))}
        <span aria-current="true">/{cidr}</span>
      </nav>
      <div
        key={`${network}/${cidr}`}
        className={`map${blocks.length > 16 ? ' dense' : ''}`}
        style={{ '--columns': columns, '--rows': next ? blocks.length / columns : 1, transformOrigin: origin }}
        onKeyDown={onKeyDown}
        onPointerLeave={() => setHovered(null)}
      >
        {next ? blocks.map((block, i) => (
          <button
            key={block.address}
            type="button"
            className={block.address === here ? 'here' : ''}
            tabIndex={i === 0 ? 0 : -1}
            aria-label={`Open ${block.address}/${block.cidr}`}
            onClick={() => zoom(block, i)}
            onPointerEnter={() => setHovered(block)}
            onFocus={() => setHovered(block)}
          >
            <b>{new IPv6Address(block.address).expanded.split(':')[group]}</b>
            {blocks.length <= 16 && <small>/{next}</small>}
          </button>
        )) : (
          <div className="whole">
            <b>/{cidr}</b>
            <p>{cidr === 64 ? 'This is one network. Subnets don’t get smaller than this.' : 'This is a piece of a single /64 network.'}</p>
          </div>
        )}
      </div>
      <div className="headline small" aria-live="polite">
        <h1>{hovered ? `${hovered.address}/${hovered.cidr}` : `${network}/${cidr}`}</h1>
        <p>{hovered ? 'Click to zoom in.' : next ? `Holds ${blocks.length} blocks of /${next}. The filled one has your address.` : 'Pick a size above to zoom out.'}</p>
      </div>
    </div>
  );
}
