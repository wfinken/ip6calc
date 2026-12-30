export class IPv6Address {
    constructor(address) {
        this.original = address;
        this.bigInt = IPv6Address.parse(address);
    }

    static isValid(address) {
        try {
            this.parse(address);
            return true;
        } catch {
            return false;
        }
    }

    // Parse IPv6 string to BigInt
    static parse(address) {
        if (!address) throw new Error("Enter an IPv6 address");

        // A dotted IPv4 tail (::ffff:192.0.2.1) stands for the last two groups
        if (address.includes(".")) {
            const cut = address.lastIndexOf(":") + 1;
            if (cut === 0) throw new Error("That looks like IPv4. Use the IPv4 tab to convert it.");
            const hex = IPv6Address.ipv4ToHex(address.slice(cut));
            address = `${address.slice(0, cut)}${hex.slice(0, 4)}:${hex.slice(4)}`;
        }

        if (/[^0-9a-fA-F:]/.test(address)) throw new Error("Only 0-9, a-f and colons are allowed");

        const halves = address.split("::");
        if (halves.length > 2) throw new Error("'::' can only appear once");

        const groups = halves.map(half => (half ? half.split(":") : []));
        if (groups.flat().includes("")) throw new Error("There is a stray colon");
        if (groups.flat().some(group => group.length > 4)) throw new Error("Each group can have at most 4 digits");

        const count = groups.flat().length;
        if (halves.length === 1 && count !== 8) {
            throw new Error(`Expected 8 groups, found ${count}. Use '::' to stand in for zeros.`);
        }
        if (halves.length === 2 && count > 7) throw new Error("Too many groups");

        const zeros = Array(8 - count).fill("0");
        return [...groups[0], ...zeros, ...(groups[1] ?? [])]
            .reduce((value, group) => (value << 16n) + BigInt(parseInt(group, 16)), 0n);
    }

    static fromBigInt(bigInt) {
        const segments = [];
        for (let i = 7n; i >= 0n; i--) {
            const shift = i * 16n;
            const segment = (bigInt >> shift) & 0xffffn;
            segments.push(segment.toString(16));
        }
        return new IPv6Address(segments.join(":"));
    }

    get expanded() {
        let hex = this.bigInt.toString(16).padStart(32, "0");
        const chunks = [];
        for (let i = 0; i < 32; i += 4) {
            chunks.push(hex.slice(i, i + 4));
        }
        return chunks.join(":");
    }

    get canonical() {
        const segments = [];
        let temp = this.bigInt;
        for (let i = 7n; i >= 0n; i--) {
            const shift = i * 16n;
            const segment = (temp >> shift) & 0xffffn;
            segments.push(Number(segment));
        }

        let maxLen = 0;
        let maxStart = -1;
        let currentLen = 0;
        let currentStart = -1;

        for (let i = 0; i < 8; i++) {
            if (segments[i] === 0) {
                if (currentLen === 0) currentStart = i;
                currentLen++;
            } else {
                if (currentLen > maxLen) {
                    maxLen = currentLen;
                    maxStart = currentStart;
                }
                currentLen = 0;
            }
        }
        if (currentLen > maxLen) {
            maxLen = currentLen;
            maxStart = currentStart;
        }

        let result = segments.map(s => s.toString(16));

        if (maxLen > 1) {
            const pre = result.slice(0, maxStart);
            const post = result.slice(maxStart + maxLen);

            let preStr = pre.join(":");
            let postStr = post.join(":");

            return `${preStr}::${postStr}`;
        }

        return result.join(":");
    }

    get type() {
        const val = this.bigInt;

        if (val === 0n) return "Unspecified";
        if (val === 1n) return "Loopback";

        const high8 = val >> 120n;
        if (high8 === 0xffn) return "Multicast";

        const high10 = val >> 118n;
        if (high10 === 0x3fan) return "Link-Local";

        // Unique Local: fc00::/7 (1111 110x) -> High 7 bits are 1111 110 (0x7e? No. 0xfc is 1111 1100. )
        // fc = 1111 1100. fd = 1111 1101. Both start with 1111 110.
        const high7 = val >> 121n;
        if (high7 === 0x7en) return "Unique Local"; // 1111 110 is 0x7e. Correct.

        const high3 = val >> 125n;
        if (high3 === 0x01n) return "Global Unicast"; // 001

        return "Unknown/Reserved";
    }

    get binary() {
        return this.bigInt.toString(2).padStart(128, '0');
    }

    get reverseDNS() {
        const hex = this.bigInt.toString(16).padStart(32, '0');
        return hex.split('').reverse().join('.') + '.ip6.arpa';
    }

    // --- Transition Helpers ---

    static ipv4ToHex(ipv4) {
        if (!/^(\d{1,3}\.){3}\d{1,3}$/.test(ipv4)) throw new Error("Enter an IPv4 address like 192.0.2.1");
        const parts = ipv4.split('.').map(Number);
        if (parts.some(p => p < 0 || p > 255)) throw new Error("Each IPv4 number must be 0 to 255");
        return parts.map(p => p.toString(16).padStart(2, '0')).join('');
    }

    static createNAT64(ipv4) {
        const hex = this.ipv4ToHex(ipv4);
        // Well-Known Prefix 64:ff9b::/96
        const addr = `64:ff9b::${hex.slice(0, 4)}:${hex.slice(4)}`;
        return new IPv6Address(addr);
    }

    static create6to4(ipv4) {
        const hex = this.ipv4ToHex(ipv4);
        // 2002:aabb:ccdd::
        const addr = `2002:${hex.slice(0, 4)}:${hex.slice(4)}::`;
        return new IPv6Address(addr);
    }

    static createISATAP(ipv4, prefix = "fe80::") {
        const hex = this.ipv4ToHex(ipv4);
        // ISATAP IID: ::0000:5efe:V.4.A.D (where V4AD is hex IP)
        // Modified EUI-64 format for ISATAP looks like 0000:5EFE:IP:V4
        // Usually appended to a /64 prefix.
        // If prefix is just "fe80::", we want "fe80::5efe:aabb:ccdd" (compressed)
        // or expanding the prefix if it's already complex.

        // We'll assume prefix is a clean base like "2001:db8::" or "fe80::"
        // remove trailing "::" or ":" to append
        let cleanPrefix = prefix.replace(/:+$/, '');
        if (!cleanPrefix) cleanPrefix = "fe80";

        const addr = `${cleanPrefix}::5efe:${hex.slice(0, 4)}:${hex.slice(4)}`;
        return new IPv6Address(addr);
    }
}

export class IPv6Subnet {
    constructor(addressString, cidr) {
        this.address = new IPv6Address(addressString);
        this.cidr = BigInt(cidr);
        if (this.cidr < 0n || this.cidr > 128n) throw new Error("Invalid CIDR");
    }

    get startAddress() {
        const mask = this.getMask();
        const networkVal = this.address.bigInt & mask;
        return IPv6Address.fromBigInt(networkVal);
    }

    get endAddress() {
        const hostBits = 128n - this.cidr;
        const wildCard = (1n << hostBits) - 1n;
        const mask = this.getMask();
        const networkVal = this.address.bigInt & mask;
        return IPv6Address.fromBigInt(networkVal | wildCard);
    }

    get hostsCount() {
        if (this.cidr === 128n) return 1n;
        const hostBits = 128n - this.cidr;
        return 1n << hostBits;
    }

    getMask() {
        if (this.cidr === 0n) return 0n;
        const shift = 128n - this.cidr;
        return ((1n << 128n) - 1n) >> shift << shift;
    }
}

// Split "address/length" into its parts. The length is optional.
export function parseInput(text) {
    const [address, length, ...rest] = text.trim().split("/");
    const result = { ipv6: null, cidr: null, error: null };
    if (!address && length === undefined) return result;

    try {
        result.ipv6 = new IPv6Address(address);
        if (length !== undefined) {
            if (rest.length || !/^\d{1,3}$/.test(length) || Number(length) > 128) {
                throw new Error("The prefix length must be 0 to 128");
            }
            result.cidr = Number(length);
        }
    } catch (e) {
        return { ipv6: null, cidr: null, error: e.message };
    }
    return result;
}

// Next size down: every 8 bits to /48, then /52, /56 and /64. Never more than 256 children.
export function nextPrefix(cidr) {
    if (cidr >= 64) return null;
    if (cidr < 48) return (Math.floor(cidr / 8) + 1) * 8;
    return [52, 56, 64].find(size => size > cidr);
}

export function childSubnets(address, cidr) {
    const next = nextPrefix(cidr);
    if (next === null) return [];
    const start = new IPv6Subnet(address, cidr).startAddress.bigInt;
    const size = 1n << BigInt(128 - next);
    return Array.from({ length: 2 ** (next - cidr) }, (_, i) => ({
        address: IPv6Address.fromBigInt(start + BigInt(i) * size).canonical,
        cidr: next,
    }));
}

// Up to `count` addresses in a row, stopping at the end of the subnet.
export function listAddresses(address, cidr, count) {
    const start = new IPv6Address(address).bigInt;
    const left = new IPv6Subnet(address, cidr).endAddress.bigInt - start + 1n;
    const length = left < BigInt(count) ? Number(left) : count;
    return Array.from({ length }, (_, i) => IPv6Address.fromBigInt(start + BigInt(i)).canonical);
}

// The 8 bytes of a modified EUI-64 interface ID and its link-local address, or null.
export function macToEUI64(mac) {
    const hex = mac.trim().replace(/[:.-]/g, "").toLowerCase();
    if (!/^[0-9a-f]{12}$/.test(hex)) return null;
    const bytes = hex.match(/../g);
    const flipped = (parseInt(bytes[0], 16) ^ 2).toString(16).padStart(2, "0");
    const id = [flipped, ...bytes.slice(1, 3), "ff", "fe", ...bytes.slice(3)];
    const groups = id.join("").match(/.{4}/g).join(":");
    return { mac: bytes, id, address: new IPv6Address(`fe80::${groups}`) };
}

const SCALE = ["", "thousand", "million", "billion", "trillion", "quadrillion", "quintillion",
    "sextillion", "septillion", "octillion", "nonillion", "decillion", "undecillion"];

// 2 to a power, in words: 64 gives "18.4 quintillion".
export function powerInWords(power) {
    const value = 2 ** power;
    if (value < 1e6) return value.toLocaleString("en-US");
    const step = Math.floor(Math.log10(value) / 3);
    return `${(value / 1000 ** step).toFixed(1).replace(".0", "")} ${SCALE[step]}`;
}

// A private /48 with 40 random bits, as RFC 4193 asks for.
export function randomPrivateNetwork() {
    const hex = Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(16).padStart(2, "0")).join("");
    return new IPv6Address(`fd${hex.slice(0, 2)}:${hex.slice(2, 6)}:${hex.slice(6)}::1`).canonical;
}
