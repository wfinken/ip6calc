# IP6Calc

An IPv6 subnet calculator that runs entirely in your browser, at [ipcalc.williamfinken.com](https://ipcalc.williamfinken.com).

## Views

- **Address**: All 32 hex digits as tiles, each with its four bits. Drag across them to move the network split. The page changes color with the address type.
- **Subnets**: A map of the blocks inside a network. Click one to zoom in.
- **IPv4**: Where an IPv4 address ends up inside a NAT64, 6to4 or ISATAP address.
- **MAC**: How a device builds its own address from its MAC address (EUI-64), in five steps.
- **Packet**: What each field in the IPv6 header does.

The panel beside them has the address range and reverse DNS name, config for Cisco IOS, Junos, Arista EOS and Linux, address lists saved as CSV or JSON, random private networks, saved addresses, simple explanations and four themes.

Links such as `https://ipcalc.williamfinken.com/#2001:db8::1/64` open an address. Browsers never send the part after `#` to the server.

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
