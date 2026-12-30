import { useState } from 'react';
import { Section, TextField } from './ui';

const PLATFORMS = {
  cisco: { name: 'Cisco IOS', port: 'GigabitEthernet0/1', config: (port, address) => `interface ${port}\n ipv6 address ${address}\n no shutdown\n exit` },
  juniper: { name: 'Junos', port: 'ge-0/0/0', config: (port, address) => `set interfaces ${port} unit 0 family inet6 address ${address}` },
  arista: { name: 'Arista EOS', port: 'Ethernet1', config: (port, address) => `interface ${port}\n ipv6 address ${address}` },
  linux: { name: 'Linux', port: 'eth0', config: (port, address) => `ip addr add ${address} dev ${port}\nip link set ${port} up` },
};

// The result gets pasted into a shell or router, so allow only characters used in interface names.
const PORT_NAME = /^[A-Za-z0-9][A-Za-z0-9/._:@-]*$/;

export function ConfigSection({ address, copy }) {
  const [platform, setPlatform] = useState('cisco');
  const [ports, setPorts] = useState({});
  const port = ports[platform] ?? PLATFORMS[platform].port;
  const valid = PORT_NAME.test(port);
  const config = valid ? PLATFORMS[platform].config(port, address) : null;

  return (
    <Section title="Set it up">
      <div className="choices two">
        {Object.entries(PLATFORMS).map(([id, { name }]) => (
          <button key={id} type="button" aria-pressed={platform === id} onClick={() => setPlatform(id)}>{name}</button>
        ))}
      </div>
      <TextField
        label="Interface name"
        value={port}
        error={!valid && 'Use letters, numbers and / . _ : @ - with no spaces.'}
        onChange={(e) => setPorts({ ...ports, [platform]: e.target.value })}
      />
      {config && <pre>{config}</pre>}
      {config && <button type="button" className="button" onClick={() => copy(config, 'Config')}>Copy config</button>}
    </Section>
  );
}
