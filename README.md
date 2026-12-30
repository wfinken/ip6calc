# IP6Calc

An IPv6 subnet calculator that runs entirely in your browser, at [ipcalc.williamfinken.com](https://ipcalc.williamfinken.com).

## Features

- **Calculator**: Short and full forms, network range, address count, address type and reverse DNS name. Accepts `address`, `address/length` and IPv4 tails such as `::ffff:192.0.2.1`.
- **Bit ruler**: All 128 bits under their hex digits. Click a bit to move the network/host split.
- **Subnets**: Split a network into /52, /56 and /64 blocks.
- **Config**: Interface commands for Cisco IOS, Juniper Junos, Arista EOS and Linux.
- **Address list**: Up to 1,000 addresses in a row, saved as CSV or JSON.
- **IPv4**: NAT64, 6to4 and ISATAP addresses.
- **EUI-64**: How a MAC address becomes an interface ID, step by step.
- **Packet header**: What each field in the IPv6 header does.
- **Simple mode**, saved addresses, and light, dark and hacker themes.

## Development

Needs Node.js 22.19 or later.

```bash
npm install
npm run dev      # Development server, without the security headers
npm run preview  # Production build in Wrangler, with the security headers
npm test
npm run lint
```

The address math is in `src/utils/ipv6.js`, with tests beside it. It uses BigInt, so every 128-bit value is exact.

## Security

`public/_headers` sets a strict Content-Security-Policy. `connect-src 'none'` stops the page from making network requests from scripts, so addresses stay in the browser. Inline scripts, inline styles and third-party hosts are blocked too, which is why the fonts are bundled.

## Deployment

The site is static files on Cloudflare Workers. Cloudflare builds and deploys it whenever `main` changes, so merging a pull request puts it live. `wrangler.toml` sets the domain.

To deploy by hand, run `npm run deploy`.

## License

MIT
