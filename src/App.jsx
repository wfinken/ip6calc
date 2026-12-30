import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AddressStage } from './components/AddressStage';
import { IPv4Stage, MacStage } from './components/ByteStages';
import { ConfigSection } from './components/ConfigSection';
import { ListSection } from './components/ListSection';
import { PacketStage } from './components/PacketStage';
import { SubnetStage } from './components/SubnetStage';
import { Hint, Section, TextField, Value } from './components/ui';
import simpleContent from './data/simpleModeContent.json';
import { MAC_STEPS } from './data/macSteps';
import { PACKET_FIELDS } from './data/packetFields';
import { KINDS, KIND_OF_TYPE, SIZES } from './kinds';
import { IPv6Address, IPv6Subnet, macToEUI64, parseInput } from './utils/ipv6';
import { getContext } from './utils/knowledgeBase';
import { load, loadFavorites, save, saveFavorites } from './utils/storage';

const VIEWS = [['address', 'Address'], ['subnets', 'Subnets'], ['ipv4', 'IPv4'], ['mac', 'MAC'], ['packet', 'Packet']];

const METHODS = [
  { id: 'NAT64', hint: 'Lets IPv6-only devices reach IPv4 servers.', convert: (ipv4) => IPv6Address.createNAT64(ipv4) },
  { id: '6to4', hint: 'An older way to carry IPv6 over IPv4. Rarely used now.', convert: (ipv4) => IPv6Address.create6to4(ipv4) },
  { id: 'ISATAP', hint: 'Tunnels IPv6 across an office IPv4 network.', convert: (ipv4, prefix) => IPv6Address.createISATAP(ipv4, prefix) },
];

const SIMPLE_TYPES = {
  'Global Unicast': simpleContent.address_changeTextglobal_unicast,
  'Link-Local': simpleContent.address_changeTextlink_local,
  Loopback: simpleContent.address_changeTextloopback,
};

// Links look like ipcalc.williamfinken.com/#2001:db8::1/64. The part after # never reaches the server.
function readLink() {
  try {
    const { ipv6, cidr } = parseInput(decodeURIComponent(location.hash.slice(1)));
    return ipv6 && { address: ipv6.canonical, cidr: cidr ?? 64 };
  } catch {
    return null;
  }
}

function attempt(convert) {
  try {
    return { value: convert() };
  } catch (e) {
    return { error: e.message };
  }
}

export default function App() {
  const [start] = useState(() => readLink() ?? { address: '2001:db8:cafe:42::1f', cidr: 48 });
  const [text, setText] = useState(start.address);
  const [address, setAddress] = useState(start.address);
  const [cidr, setCidr] = useState(start.cidr);
  const [view, setView] = useState('address');
  const [favorites, setFavorites] = useState(loadFavorites);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'system');
  const [isSimple, setIsSimple] = useState(() => load('ip6calc_mode') === 'simple');
  const [ipv4, setIpv4] = useState('192.0.2.146');
  const [method, setMethod] = useState('NAT64');
  const [prefix, setPrefix] = useState('fe80::');
  const [mac, setMac] = useState('00:0c:29:ab:cd:ef');
  const [step, setStep] = useState(0);
  const [field, setField] = useState('source_address');
  const [toast, setToast] = useState({ text: '', visible: false });
  const timer = useRef();
  const panel = useRef(null);

  // The stage keeps showing the last good address while a new one is being typed.
  const error = text.trim() ? parseInput(text).error : 'Enter an IPv6 address';
  const ipv6 = useMemo(() => new IPv6Address(address), [address]);
  const subnet = useMemo(() => new IPv6Subnet(address, cidr), [address, cidr]);
  const type = getContext(ipv6.type);
  const kind = KIND_OF_TYPE[ipv6.type] ?? 'other';
  const full = `${address}/${cidr}`;

  const open = useCallback((next, size) => {
    setText(next);
    setAddress(next);
    setCidr(size);
  }, []);

  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    save('ip6calc_theme', theme);
  }, [theme]);

  // Wait for a drag to settle: browsers limit how often the address bar can change.
  useEffect(() => {
    const wait = setTimeout(() => history.replaceState(null, '', `#${full}`), 300);
    return () => clearTimeout(wait);
  }, [full]);

  useEffect(() => {
    const follow = () => {
      const link = readLink();
      if (link) open(link.address, link.cidr);
    };
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, [open]);

  const say = (message) => {
    clearTimeout(timer.current);
    setToast({ text: message, visible: true });
    timer.current = setTimeout(() => setToast({ text: message, visible: false }), 1800);
  };

  const copy = (value, name) =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(value))
      .then(() => say(`${name} copied`), () => say('Your browser blocked copying'));

  const changeText = (value) => {
    setText(value);
    const parsed = parseInput(value);
    if (parsed.ipv6) setAddress(parsed.ipv6.canonical);
    if (parsed.cidr !== null) setCidr(parsed.cidr);
  };

  const changeView = (next) => {
    setView(next);
    if (panel.current) panel.current.scrollTop = 0;
  };

  const updateFavorites = (list) => {
    setFavorites(list);
    saveFavorites(list);
  };
  const isSaved = favorites.some((item) => item.address === address && item.cidr === cidr);

  const ipv4Text = ipv4.trim();
  const ipv4Error = attempt(() => IPv6Address.ipv4ToHex(ipv4Text)).error;
  const active = METHODS.find((item) => item.id === method);
  const converted = attempt(() => active.convert(ipv4Text, prefix.trim()));
  const macResult = macToEUI64(mac);

  const stages = {
    address: () => <AddressStage ipv6={ipv6} cidr={cidr} setCidr={setCidr} />,
    subnets: () => <SubnetStage ipv6={ipv6} subnet={subnet} cidr={cidr} open={open} setCidr={setCidr} />,
    ipv4: () => (converted.value
      ? <IPv4Stage ipv4={ipv4Text} method={method} result={converted.value} />
      : <p className="blank">Enter a full IPv4 address to see it here.</p>),
    mac: () => (macResult
      ? <MacStage mac={mac} step={step} />
      : <p className="blank">Enter all 12 digits of a MAC address to see it here.</p>),
    packet: () => <PacketStage address={address} field={field} setField={setField} />,
  };

  const addressSection = (
    <Section title="Address">
      <TextField
        label="IPv6 address"
        value={text}
        placeholder="2001:db8::1"
        error={error}
        onChange={(e) => changeText(e.target.value)}
        onBlur={() => !error && setText(text.trim().split('/')[0])}
      />
      <div className="choices three">
        {KINDS.map((item) => (
          <button key={item.id} type="button" data-kind={item.id} title={item.title} aria-pressed={kind === item.id} onClick={() => open(...item.example())}>
            {item.name}
          </button>
        ))}
      </div>
      <Hint>{(isSimple && SIMPLE_TYPES[ipv6.type]?.simple_explanation) || type.description}</Hint>
    </Section>
  );

  const sizeSection = (
    <Section title="Size">
      <label className="slider">
        <span>Prefix length</span><output>/{cidr}</output>
        <input type="range" min="0" max="128" value={cidr} style={{ '--at': `${(cidr / 128) * 100}%` }} onChange={(e) => setCidr(Number(e.target.value))} />
      </label>
      <div className="sizes">
        {SIZES.map(([size, name]) => (
          <button key={size} type="button" aria-pressed={cidr === size} onClick={() => setCidr(size)}><b>/{size}</b>{name}</button>
        ))}
      </div>
      {isSimple && <Hint>{simpleContent.prefix.simple_explanation}</Hint>}
    </Section>
  );

  const savedSection = favorites.length > 0 && (
    <Section title="Saved">
      <ul className="saved">
        {favorites.map((item, index) => {
          const name = `${item.address}/${item.cidr}`;
          return (
            <li key={`${name}-${index}`}>
              <button type="button" onClick={() => open(new IPv6Address(item.address).canonical, item.cidr)}><code>{name}</code></button>
              <button type="button" aria-label={`Remove ${name}`} onClick={() => updateFavorites(favorites.filter((_, i) => i !== index))}>×</button>
            </li>
          );
        })}
      </ul>
    </Section>
  );

  const addressActions = (
    <>
      <button type="button" className="primary" onClick={() => copy(full, 'Address')}>Copy address</button>
      <div className="buttons">
        <button type="button" className="button" onClick={() => copy(`${location.origin}/#${full}`, 'Link')}>Copy link</button>
        <button type="button" className="button" disabled={isSaved} onClick={() => updateFavorites([...favorites, { address, cidr }])}>{isSaved ? 'Saved' : 'Save'}</button>
      </div>
    </>
  );

  return (
    <div className="app" data-kind={kind}>
      <main className="stage">
        <a className="wordmark" href="/"><img src="/favicon.svg" width="28" height="28" alt="" />IP6Calc</a>
        <div className="canvas" key={view}>{stages[view]()}</div>
        <nav className="dock" aria-label="View">
          {VIEWS.map(([id, name]) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => changeView(id)}>{name}</button>
          ))}
        </nav>
        <div className="toast" role="status" data-visible={toast.visible}>{toast.text}</div>
      </main>

      <aside className="inspector" aria-label="Controls">
        <div className="sections" ref={panel}>
          {(view === 'address' || view === 'subnets') && addressSection}
          {(view === 'address' || view === 'subnets') && sizeSection}
          {view === 'address' && (
            <Section title="Range">
              {isSimple && <Hint>{simpleContent.network_range.simple_explanation}</Hint>}
              <div className="values">
                <Value label="First address" value={subnet.startAddress.canonical} copy={copy} />
                <Value label="Last address" value={subnet.endAddress.canonical} copy={copy} />
                <Value label="Total addresses" value={subnet.hostsCount.toLocaleString('en-US')} copy={copy} />
                <Value label="Full form" value={ipv6.expanded} copy={copy} />
                <Value label="Reverse DNS" value={ipv6.reverseDNS} copy={copy} />
              </div>
            </Section>
          )}
          {(view === 'address' || view === 'subnets') && savedSection}
          {view === 'address' && <ConfigSection address={full} copy={copy} />}
          {view === 'address' && <ListSection address={address} cidr={cidr} copy={copy} />}

          {view === 'ipv4' && (
            <Section title="IPv4 to IPv6">
              <TextField label="IPv4 address" value={ipv4} placeholder="192.0.2.1" error={ipv4Error} onChange={(e) => setIpv4(e.target.value)} />
              <div className="choices three">
                {METHODS.map(({ id }) => <button key={id} type="button" aria-pressed={method === id} onClick={() => setMethod(id)}>{id}</button>)}
              </div>
              <Hint>{active.hint}</Hint>
              {method === 'ISATAP' && (
                <TextField label="Prefix" value={prefix} placeholder="fe80::" error={!ipv4Error && converted.error} onChange={(e) => setPrefix(e.target.value)} />
              )}
            </Section>
          )}

          {view === 'mac' && (
            <Section title="MAC to IPv6">
              <TextField label="MAC address" value={mac} error={!macResult && 'Use 12 hex digits, like 00:0c:29:ab:cd:ef.'} onChange={(e) => setMac(e.target.value)} />
              <Hint>{isSimple ? simpleContent.eui64_visualizer.simple_explanation : 'How a device builds its own address, called EUI-64.'}</Hint>
              <ol className="steps">
                {MAC_STEPS.map(([name], i) => (
                  <li key={name}><button type="button" aria-pressed={step === i} onClick={() => setStep(i)}><b>{i + 1}</b>{name}</button></li>
                ))}
              </ol>
            </Section>
          )}

          {view === 'packet' && (
            <Section title="Packet header">
              <Hint>Every IPv6 packet starts with these 40 bytes. This example is sent from your address.</Hint>
              <ul className="fields">
                {PACKET_FIELDS.map(([id, name, bits]) => (
                  <li key={id}><button type="button" aria-pressed={field === id} onClick={() => setField(id)}>{name}<span>{bits} bits</span></button></li>
                ))}
              </ul>
            </Section>
          )}
          <AboutSection
            theme={theme}
            setTheme={setTheme}
            isSimple={isSimple}
            setIsSimple={(value) => { setIsSimple(value); save('ip6calc_mode', value ? 'simple' : 'engineer'); }}
          />
        </div>

        <div className="export">
          {(view === 'address' || view === 'subnets') && addressActions}
          {view === 'ipv4' && (
            <button type="button" className="primary" disabled={!converted.value} onClick={() => copy(converted.value.canonical, 'Address')}>Copy address</button>
          )}
          {view === 'mac' && (
            <>
              <button type="button" className="primary" disabled={!macResult} onClick={() => (step < 4 ? setStep(step + 1) : copy(macResult.address.canonical, 'Address'))}>
                {step < 4 ? 'Next step' : 'Copy address'}
              </button>
              <button type="button" className="button" disabled={step === 0} onClick={() => setStep(0)}>Start over</button>
            </>
          )}
          {view === 'packet' && <button type="button" className="primary" onClick={() => changeView('address')}>Change the address</button>}
          <p className="hint">Your addresses never leave this browser.</p>
        </div>
      </aside>
    </div>
  );
}
