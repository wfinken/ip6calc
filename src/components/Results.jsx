import { CopyButton } from './CopyButton';
import { SimpleNote } from './SimpleNote';
import { getContext } from '../utils/knowledgeBase';

const SIMPLE_TYPES = {
  'Global Unicast': 'address_type_global_unicast',
  'Link-Local': 'address_type_link_local',
  Loopback: 'address_type_loopback',
};

function Row({ label, value, copy = value, note, children }) {
  return (
    <div className="row">
      <dt>{label}</dt>
      <dd>
        <span className="value">{value}</span>
        {children}
        <SimpleNote content={note} />
      </dd>
      <dd className="row-action"><CopyButton text={copy} label={label.toLowerCase()} /></dd>
    </div>
  );
}

export function Results({ ipv6, subnet, simple }) {
  const start = subnet.startAddress;
  const end = subnet.endAddress;
  const total = subnet.hostsCount;
  const type = getContext(ipv6.type);

  return (
    <div className="results">
      <section>
        <h2>Address and range</h2>
        <dl>
          <Row label="Short form" value={ipv6.canonical} note={simple?.canonical_form} />
          <Row label="Full form" value={ipv6.expanded} note={simple?.expanded_form} />
          <Row label="Network start" value={start.canonical} note={simple?.network_range}>
            <span className="sub">{start.expanded}</span>
          </Row>
          <Row label="Network end" value={end.canonical}>
            <span className="sub">{end.expanded}</span>
          </Row>
          <Row label="Total addresses" value={total.toLocaleString('en-US')} copy={total.toString()} note={simple?.total_hosts}>
            <span className="sub">2<sup>{128 - Number(subnet.cidr)}</sup></span>
          </Row>
          <Row label="Reverse DNS" value={ipv6.reverseDNS} />
        </dl>
      </section>
      <section className="type">
        <h2>{type.title}</h2>
        <SimpleNote content={simple?.[SIMPLE_TYPES[ipv6.type]]} />
        <p>{type.description}</p>
        <h3>Common use</h3>
        <p>{type.usage}</p>
      </section>
    </div>
  );
}
