import { randomPrivateNetwork } from './utils/ipv6';

// Each address type has its own color, set in index.css by data-kind.
export const KIND_OF_TYPE = {
  'Global Unicast': 'public',
  'Unique Local': 'private',
  'Link-Local': 'link',
  Multicast: 'multicast',
  Loopback: 'loopback',
};

export const KINDS = [
  { id: 'public', name: 'Public', example: () => ['2001:db8:cafe:42::1f', 48] },
  { id: 'private', name: 'Private', title: 'Make a random private network', example: () => [randomPrivateNetwork(), 48] },
  { id: 'link', name: 'Link-local', example: () => ['fe80::20c:29ff:feab:cdef', 64] },
  { id: 'multicast', name: 'Multicast', example: () => ['ff02::fb', 128] },
  { id: 'loopback', name: 'Loopback', example: () => ['::1', 128] },
  { id: 'other', name: 'Everything', example: () => ['::', 0] },
];

export const SIZES = [[32, 'Provider'], [48, 'Site'], [56, 'Home'], [64, 'Network'], [128, 'Device']];
