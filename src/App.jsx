import { useEffect, useMemo, useState } from 'react';
import { BitRuler } from './components/BitRuler';
import { BulkGenerator } from './components/BulkGenerator';
import { ConfigGenerator } from './components/ConfigGenerator';
import { EUI64Visualizer } from './components/EUI64Visualizer';
import { Favorites } from './components/Favorites';
import { HeaderVisualizer } from './components/HeaderVisualizer';
import { NumberInput } from './components/NumberInput';
import { Results } from './components/Results';
import { SimpleNote } from './components/SimpleNote';
import { SubnetTree } from './components/SubnetTree';
import { Tabs } from './components/Tabs';
import { TransitionTools } from './components/TransitionTools';
import { IPv6Subnet, parseInput } from './utils/ipv6';
import { load, loadFavorites, save, saveFavorites } from './utils/storage';
import simpleContent from './data/simpleModeContent.json';
import { faq, sources } from './data/bottomContent.json';

export default function App() {
  const [text, setText] = useState('2001:db8::1');
  const [cidr, setCidr] = useState(64);
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme ?? 'system');
  const [isSimple, setIsSimple] = useState(() => load('ip6calc_mode') === 'simple');
  const [favorites, setFavorites] = useState(loadFavorites);

  const { ipv6, error } = useMemo(() => parseInput(text), [text]);
  const subnet = useMemo(() => (ipv6 ? new IPv6Subnet(ipv6.canonical, cidr) : null), [ipv6, cidr]);
  const simple = isSimple ? simpleContent : null;

  useEffect(() => {
    if (theme === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    save('ip6calc_theme', theme);
  }, [theme]);

  const changeText = (value) => {
    setText(value);
    const parsed = parseInput(value);
    if (parsed.cidr !== null) setCidr(parsed.cidr);
  };

  const changeMode = (value) => {
    setIsSimple(value);
    save('ip6calc_mode', value ? 'simple' : 'engineer');
  };

  const open = (address, size) => {
    setText(address);
    setCidr(size);
  };

  const updateFavorites = (list) => {
    setFavorites(list);
    saveFavorites(list);
  };

  const isSaved = favorites.some((item) => item.address === ipv6?.canonical && item.cidr === cidr);

  return (
    <>
      <header className="top">
        <div className="wrap">
          <a className="brand" href="/"><img src="/favicon.svg" width="28" height="28" alt="" />IP6Calc</a>
          <div className="segmented" role="group" aria-label="Level of detail">
            <button type="button" aria-pressed={!isSimple} onClick={() => changeMode(false)}>Engineer</button>
            <button type="button" aria-pressed={isSimple} onClick={() => changeMode(true)}>Simple</button>
          </div>
          <select aria-label="Theme" value={theme} onChange={(e) => setTheme(e.target.value)}>
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
            <option value="hacker">Hacker</option>
          </select>
        </div>
      </header>

      <main className="wrap">
        <h1>IPv6 subnet calculator</h1>
        <SimpleNote content={simple?.ipv6_what_is} />

        <section className="calculator" aria-label="Calculator">
          <div className="entry">
            <label className="entry-address">
              IPv6 address
              <input
                type="text"
                value={text}
                placeholder="2001:db8::1"
                autoComplete="off"
                autoCapitalize="none"
                spellCheck="false"
                aria-invalid={Boolean(error)}
                aria-describedby="address-error"
                onChange={(e) => changeText(e.target.value)}
                onBlur={() => ipv6 && setText(text.trim().split('/')[0])}
              />
            </label>
            <label className="entry-prefix">
              Prefix length
              <span className="slash"><NumberInput value={cidr} min={0} max={128} onChange={setCidr} /></span>
            </label>
            <button
              type="button"
              className="button"
              disabled={!ipv6 || isSaved}
              onClick={() => updateFavorites([...favorites, { address: ipv6.canonical, cidr }])}
            >
              {isSaved ? 'Saved' : 'Save'}
            </button>
          </div>
          <p id="address-error" className="error" role="alert">{error}</p>

          {ipv6 ? (
            <>
              <BitRuler ipv6={ipv6} cidr={cidr} setCidr={setCidr} />
              <input
                className="slider"
                type="range"
                min="0"
                max="128"
                value={cidr}
                aria-label="Prefix length"
                onChange={(e) => setCidr(Number(e.target.value))}
              />
              <p className="legend">
                <span><i className="net" />Network: {cidr} bits</span>
                <span><i className="host" />Host: {128 - cidr} bits</span>
                <span className="legend-tip">Click a bit or drag the slider to move the split.</span>
              </p>
              <SimpleNote content={simple?.prefix} />
            </>
          ) : (
            <p className="empty">{error ? 'Fix the address to see its bits.' : 'Enter an IPv6 address to begin.'}</p>
          )}
        </section>

        <Favorites
          favorites={favorites}
          onLoad={(item) => open(item.address, item.cidr)}
          onRemove={(index) => updateFavorites(favorites.filter((_, i) => i !== index))}
        />

        {ipv6 && <Results ipv6={ipv6} subnet={subnet} simple={simple} />}

        <section aria-labelledby="tools-title">
          <h2 id="tools-title">Tools</h2>
          <Tabs
            label="Tools"
            tabs={[
              { id: 'subnets', name: 'Subnets', panel: <SubnetTree subnet={subnet} cidr={cidr} setCidr={setCidr} onUse={open} /> },
              { id: 'config', name: 'Config', panel: <ConfigGenerator ipv6={ipv6} cidr={cidr} /> },
              { id: 'list', name: 'Address list', panel: <BulkGenerator ipv6={ipv6} cidr={cidr} /> },
              { id: 'ipv4', name: 'IPv4', panel: <TransitionTools /> },
              { id: 'eui64', name: 'EUI-64', panel: <EUI64Visualizer simple={simple} /> },
              { id: 'packet', name: 'Packet header', panel: <HeaderVisualizer /> },
            ]}
          />
        </section>

        <section aria-labelledby="faq-title">
          <h2 id="faq-title">Questions</h2>
          <div className="faq">
            {faq.map(({ question, answer }) => (
              <div key={question}><h3>{question}</h3><p>{answer}</p></div>
            ))}
          </div>
        </section>

        <section aria-labelledby="sources-title">
          <h2 id="sources-title">Sources</h2>
          <ul className="sources">
            {sources.map(({ title, url, description }) => (
              <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a><p>{description}</p></li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p>Everything is worked out in your browser. The addresses you type are never sent anywhere.</p>
          <a href="https://williamfinken.com">Made by William Finken</a>
          <a href="https://github.com/wfinken/ip6calc" target="_blank" rel="noreferrer">Source on GitHub</a>
        </div>
      </footer>
    </>
  );
}
