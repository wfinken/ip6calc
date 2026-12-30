// All 128 bits under the hex digits they make up. Click a bit to end the network part there.
export function BitRuler({ ipv6, cidr, setCidr }) {
  const pick = (e) => {
    const bit = e.target.dataset.bit;
    if (bit !== undefined) setCidr(Number(bit) + 1);
  };

  return (
    <div
      className="ruler"
      aria-hidden="true"
      onClick={pick}
      onPointerOver={(e) => e.pointerType === 'mouse' && e.buttons === 1 && pick(e)}
    >
      {ipv6.expanded.split(':').map((group, g) => (
        <div className="group" key={g}>
          {[...group].map((digit, d) => {
            const first = g * 16 + d * 4;
            return (
              <div className="nibble" key={d}>
                <span className="digit">{digit}</span>
                <span className="bits">
                  {[...ipv6.binary.slice(first, first + 4)].map((bit, b) => {
                    const index = first + b;
                    return (
                      <span
                        key={b}
                        data-bit={index}
                        title={`Bit ${index + 1} of 128`}
                        className={`bit ${index < cidr ? 'net' : 'host'}${bit === '1' ? ' on' : ''}${index === cidr - 1 ? ' cut' : ''}`}
                      >
                        {bit}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
          <span className="position">{g * 16 + 1}</span>
        </div>
      ))}
    </div>
  );
}
