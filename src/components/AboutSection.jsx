import { Section, Segmented, Switch } from './ui';
import { faq, sources } from '../data/bottomContent.json';

export function AboutSection({ theme, setTheme, isSimple, setIsSimple }) {
  return (
    <Section title="More">
      <Switch label="Explain it simply" checked={isSimple} onChange={setIsSimple} />
      <Segmented label="Theme" name="theme" value={theme} onChange={setTheme} options={[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark'], ['hacker', 'Hacker']]} />
      <div className="faq">
        {faq.map(({ question, answer }) => (
          <details key={question}><summary>{question}</summary><p>{answer}</p></details>
        ))}
        <details>
          <summary>Where can I read more?</summary>
          <ul>{sources.map(({ title, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}</ul>
        </details>
      </div>
      <p className="hint">
        Made by <a href="https://williamfinken.com">William Finken</a>. <a href="https://github.com/wfinken/ip6calc" target="_blank" rel="noreferrer">Source</a>
      </p>
    </Section>
  );
}
