import { useState } from 'react';
import { CopyButton } from './CopyButton';

const VENDORS = {
  cisco: {
    name: 'Cisco IOS',
    port: 'GigabitEthernet0/1',
    config: (port, address) => `interface ${port}\n ipv6 address ${address}\n no shutdown\n exit`,
  },
  juniper: {
    name: 'Juniper Junos',
    port: 'ge-0/0/0',
    config: (port, address) => `set interfaces ${port} unit 0 family inet6 address ${address}`,
  },
  arista: {
    name: 'Arista EOS',
    port: 'Ethernet1',
    config: (port, address) => `interface ${port}\n ipv6 address ${address}`,
  },
  linux: {
    name: 'Linux (iproute2)',
    port: 'eth0',
    config: (port, address) => `ip addr add ${address} dev ${port}\nip link set ${port} up`,
  },
};

// The result gets pasted into a shell or router, so allow only characters used in interface names.
const PORT_NAME = /^[A-Za-z0-9][A-Za-z0-9/._:@-]*$/;

export function ConfigGenerator({ ipv6, cidr }) {
  const [vendor, setVendor] = useState('cisco');
  const [ports, setPorts] = useState({});
  const port = ports[vendor] ?? VENDORS[vendor].port;
  const valid = PORT_NAME.test(port);
  const config = ipv6 && valid ? VENDORS[vendor].config(port, `${ipv6.canonical}/${cidr}`) : null;

  return (
    <>
      <p className="intro">Commands that put this address on a network interface.</p>
      <div className="fields">
        <label>
          Platform
          <select value={vendor} onChange={(e) => setVendor(e.target.value)}>
            {Object.entries(VENDORS).map(([id, { name }]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label>
          Interface name
          <input
            type="text"
            value={port}
            spellCheck="false"
            autoComplete="off"
            aria-invalid={!valid}
            onChange={(e) => setPorts({ ...ports, [vendor]: e.target.value })}
          />
        </label>
      </div>
      {!valid && <p className="error" role="alert">Use letters, numbers and / . _ : @ - with no spaces.</p>}
      {!ipv6 && <p className="empty">Enter a valid address above to get its config.</p>}
      {config && (
        <div className="output">
          <pre>{config}</pre>
          <CopyButton text={config} label="config" />
        </div>
      )}
    </>
  );
}
