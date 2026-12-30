import { useRef, useState } from 'react';

// Every panel stays mounted, so switching tabs keeps what was typed.
export function Tabs({ label, tabs }) {
  const [active, setActive] = useState(0);
  const buttons = useRef([]);

  const onKeyDown = (e) => {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    buttons.current[next].focus();
  };

  return (
    <>
      <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map(({ id, name }, i) => (
          <button
            key={id}
            ref={(el) => { buttons.current[i] = el; }}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-controls={`panel-${id}`}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {name}
          </button>
        ))}
      </div>
      {tabs.map(({ id, panel }, i) => (
        <div key={id} className="panel" role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={i !== active}>
          {panel}
        </div>
      ))}
    </>
  );
}
