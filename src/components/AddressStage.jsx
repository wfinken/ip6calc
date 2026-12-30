import { useRef } from 'react';
import { powerInWords } from '../utils/ipv6';

function Face({ digit, bits, side }) {
  return (
    <span className={`face ${side}`}>
      <b key={digit}>{digit}</b>
      <span className="lamps">{[...bits].map((bit, i) => <i key={i} className={bit === '1' ? 'on' : ''} />)}</span>
    </span>
  );
}

function describe(type, cidr) {
  if (cidr === 128) return 'Exactly one address.';
  if (cidr < 64) return `Room for ${powerInWords(64 - cidr)} networks.`;
  if (type !== 'Global Unicast' && type !== 'Unique Local') return null;
  if (cidr === 64) return 'One network, 4.3 billion times the size of the whole IPv4 internet.';
  return 'Smaller than a /64, so devices can’t pick their own addresses.';
}

// 32 hex digits. Each tile has a network face laid over a host face, clipped at the split.
export function AddressStage({ ipv6, cidr, setCidr }) {
  const tiles = useRef(null);
  const digits = ipv6.expanded.replaceAll(':', '');

  const drag = (e) => {
    if (e.type === 'pointermove' && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    // The nearest tile, so the drag keeps working in the gaps and past the edges.
    let best = null;
    for (const tile of tiles.current.querySelectorAll('.tile')) {
      const box = tile.getBoundingClientRect();
      const dx = Math.max(box.left - e.clientX, 0, e.clientX - box.right);
      const dy = Math.max(box.top - e.clientY, 0, e.clientY - box.bottom);
      const distance = dx + dy * 4;
      if (!best || distance < best.distance) best = { distance, box, index: Number(tile.dataset.index) };
    }
    const part = Math.min(1, Math.max(0, (e.clientX - best.box.left) / best.box.width));
    setCidr(best.index * 4 + Math.round(part * 4));
  };

  const cutTile = Math.max(0, Math.ceil(cidr / 4) - 1);

  return (
    <div className="address-stage">
      <div
        ref={tiles}
        className="tiles"
        aria-hidden="true"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
        onPointerMove={drag}
      >
        {[...Array(8).keys()].map((g) => (
          <div className="group" key={g}>
            {[...Array(4).keys()].map((d) => {
              const index = g * 4 + d;
              const bits = ipv6.binary.slice(index * 4, index * 4 + 4);
              const filled = Math.min(4, Math.max(0, cidr - index * 4)) / 4;
              return (
                <div className="tile" key={d} data-index={index} style={{ '--filled': `${filled * 100}%` }}>
                  <Face digit={digits[index]} bits={bits} side="host" />
                  <Face digit={digits[index]} bits={bits} side="net" />
                  {index === cutTile && <span className="cut"><em>/{cidr}</em></span>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="headline">
        <h1>{powerInWords(128 - cidr)} {cidr === 128 ? 'address' : 'addresses'}</h1>
        <p>{describe(ipv6.type, cidr)}</p>
      </div>
    </div>
  );
}
