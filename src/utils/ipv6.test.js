import { describe, it, expect } from 'vitest';
import { IPv6Address, IPv6Subnet, childSubnets, listAddresses, macToEUI64, nextPrefix, parseInput, powerInWords, randomPrivateNetwork } from './ipv6';

describe('IPv6Address', () => {
    describe('Parsing & Validation', () => {
        it('parses localhost', () => {
            const addr = new IPv6Address('::1');
            expect(addr.bigInt).toBe(1n);
        });

        it('parses unspecified', () => {
            const addr = new IPv6Address('::');
            expect(addr.bigInt).toBe(0n);
        });

        it('parses full address', () => {
            const addr = new IPv6Address('2001:0db8:85a3:0000:0000:8a2e:0370:7334');
            const expected = BigInt('0x20010db885a3000000008a2e03707334');
            expect(addr.bigInt).toBe(expected);
        });

        it('parses compressed address', () => {
            const addr = new IPv6Address('2001:db8::1');
            // 2001 0db8 0000 0000 0000 0000 0000 0001
            const expected = BigInt('0x20010db8000000000000000000000001');
            expect(addr.bigInt).toBe(expected);
        });

        it('rejects invalid chars', () => {
            expect(() => new IPv6Address('g:1::')).toThrow();
        });

        it('rejects too many segments', () => {
            expect(() => new IPv6Address('1:2:3:4:5:6:7:8:9')).toThrow();
        });

        it('rejects multiple double colons', () => {
            expect(() => new IPv6Address('1::2::3')).toThrow();
        });
    });

    describe('Formatting', () => {
        it('expands correctly', () => {
            const addr = new IPv6Address('::1');
            expect(addr.expanded).toBe('0000:0000:0000:0000:0000:0000:0000:0001');
        });

        it('canonicalizes correctly', () => {
            const addr = new IPv6Address('0000:0000:0000:0000:0000:0000:0000:0001');
            expect(addr.canonical).toBe('::1');
        });

        it('canonicalizes complex case', () => {
            const addr = new IPv6Address('2001:0db8:0000:0000:0001:0000:0000:0001');
            // Should compress longest zero sequence. Equal length? First one.
            // 2001:db8::1:0:0:1
            expect(addr.canonical).toBe('2001:db8::1:0:0:1');
        });

        it('mixed case input canonicalizes to lower', () => {
            const addr = new IPv6Address('2001:DB8::');
            expect(addr.canonical).toBe('2001:db8::');
        });
    });

    describe('Type Classification', () => {
        it('identifies loopback', () => {
            expect(new IPv6Address('::1').type).toBe('Loopback');
        });

        it('identifies unspecified', () => {
            expect(new IPv6Address('::').type).toBe('Unspecified');
        });

        it('identifies multicast', () => {
            expect(new IPv6Address('ff02::1').type).toBe('Multicast');
        });

        it('identifies link-local', () => {
            expect(new IPv6Address('fe80::1').type).toBe('Link-Local');
        });

        it('identifies global unicast', () => {
            expect(new IPv6Address('2001:db8::').type).toBe('Global Unicast');
        });

        it('identifies unique local', () => {
            expect(new IPv6Address('fd00::1').type).toBe('Unique Local');
        });
    });
});

describe('IPv6Subnet', () => {
    it('calculates /64 range', () => {
        const subnet = new IPv6Subnet('2001:db8::1', 64);
        expect(subnet.startAddress.canonical).toBe('2001:db8::');
        expect(subnet.endAddress.canonical).toBe('2001:db8::ffff:ffff:ffff:ffff');
    });

    it('calculates /128 range', () => {
        const subnet = new IPv6Subnet('::1', 128);
        expect(subnet.startAddress.canonical).toBe('::1');
        expect(subnet.endAddress.canonical).toBe('::1');
        expect(subnet.hostsCount).toBe(1n);
    });

    it('calculates /0 range', () => {
        const subnet = new IPv6Subnet('::', 0);
        expect(subnet.startAddress.canonical).toBe('::');
        expect(subnet.endAddress.expanded).toBe('ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff'); // canonical would be same? No, canonical suppresses zeros, but all f isn't 0.
        expect(subnet.hostsCount).toBe(1n << 128n);
    });
});

describe('Advanced Networking Utilities', () => {
    it('generates reverse DNS', () => {
        const addr = new IPv6Address('2001:db8::1');
        const expected = '1.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.0.8.b.d.0.1.0.0.2.ip6.arpa';
        expect(addr.reverseDNS).toBe(expected);
    });

    it('converts IPv4 to Hex helper', () => {
        expect(IPv6Address.ipv4ToHex('192.168.0.1')).toBe('c0a80001');
        expect(IPv6Address.ipv4ToHex('10.0.0.0')).toBe('0a000000');
    });

    it('creates NAT64 address', () => {
        const addr = IPv6Address.createNAT64('192.0.2.1');
        expect(addr.canonical).toBe('64:ff9b::c000:201');
    });

    it('creates 6to4 address', () => {
        const addr = IPv6Address.create6to4('192.0.2.1');
        expect(addr.canonical).toBe('2002:c000:201::');
    });

    it('creates ISATAP address with default prefix', () => {
        const addr = IPv6Address.createISATAP('192.0.2.1');
        expect(addr.canonical).toBe('fe80::5efe:c000:201');
    });

    it('creates ISATAP address with custom prefix', () => {
        const addr = IPv6Address.createISATAP('192.0.2.1', '2001:db8::');
        expect(addr.canonical).toBe('2001:db8::5efe:c000:201');
    });
});

describe('Strict parsing', () => {
    it.each(['1:::2', ':1:2:3:4:5:6:7', '1::2:', ':1::2', '1:2:3:4:5:6:7:', '1:2:3:4::5:6:7:8', '12345::', '1:2:3', ':', ':::', '1.2.3.4', '::1.2.3.256'])(
        'rejects %s', (text) => expect(IPv6Address.isValid(text)).toBe(false),
    );

    it.each(['::', '1::', '::1', '1:2:3:4:5:6:7::', '::2:3:4:5:6:7:8'])(
        'accepts %s', (text) => expect(IPv6Address.isValid(text)).toBe(true),
    );

    it('reads a dotted IPv4 tail', () => {
        expect(new IPv6Address('::ffff:192.0.2.1').canonical).toBe('::ffff:c000:201');
    });
});

describe('parseInput', () => {
    it('reads an optional prefix length', () => {
        expect(parseInput(' 2001:db8::/48 ')).toMatchObject({ cidr: 48, error: null });
        expect(parseInput('2001:db8::').cidr).toBe(null);
    });

    it.each(['::/129', '::/', '::/a', '::/1/2', '/64'])('reports an error for %s', (text) => {
        expect(parseInput(text).error).toBeTruthy();
    });

    it('treats empty input as no address, not an error', () => {
        expect(parseInput('')).toEqual({ ipv6: null, cidr: null, error: null });
    });
});

describe('childSubnets', () => {
    it('starts at the network address, not the address typed in', () => {
        const children = childSubnets('2001:db8::1', 48);
        expect(children).toHaveLength(16);
        expect(children[0]).toEqual({ address: '2001:db8::', cidr: 52 });
        expect(children[15].address).toBe('2001:db8:0:f000::');
    });

    it('never lists more than 256, from any prefix', () => {
        for (let cidr = 0; cidr < 64; cidr++) {
            expect(nextPrefix(cidr)).toBeGreaterThan(cidr);
            expect(childSubnets('2001:db8::', cidr).length).toBeLessThanOrEqual(256);
        }
        expect(childSubnets('2001:db8::', 64)).toEqual([]);
    });
});

describe('listAddresses', () => {
    it('counts up from the address', () => {
        expect(listAddresses('2001:db8::ffff', 64, 2)).toEqual(['2001:db8::ffff', '2001:db8::1:0']);
    });

    it('stops at the end of the subnet', () => {
        expect(listAddresses('2001:db8::e', 124, 10)).toEqual(['2001:db8::e', '2001:db8::f']);
        expect(listAddresses('ffff:ffff:ffff:ffff:ffff:ffff:ffff:ffff', 0, 10)).toHaveLength(1);
    });
});

describe('macToEUI64', () => {
    it.each(['00:0c:29:ab:cd:ef', '00-0C-29-AB-CD-EF', '000c.29ab.cdef'])('converts %s', (mac) => {
        expect(macToEUI64(mac).address.canonical).toBe('fe80::20c:29ff:feab:cdef');
    });

    it('rejects an incomplete MAC address', () => {
        expect(macToEUI64('00:0c:29')).toBe(null);
    });
});

describe('powerInWords', () => {
    it.each([[0, '1'], [16, '65,536'], [32, '4.3 billion'], [64, '18.4 quintillion'], [80, '1.2 septillion'], [128, '340.3 undecillion']])(
        '2^%i is %s', (power, words) => expect(powerInWords(power)).toBe(words),
    );
});

describe('randomPrivateNetwork', () => {
    it('makes a different fd00::/8 network each time', () => {
        const [a, b] = [randomPrivateNetwork(), randomPrivateNetwork()];
        expect(a).toMatch(/^fd/);
        expect(new IPv6Address(a).type).toBe('Unique Local');
        expect(a).not.toBe(b);
    });
});
