export const PACKET_FIELDS = [
  ['version', 'Version', 4, () => '6'],
  ['traffic_class', 'Traffic class', 8, () => '0'],
  ['flow_label', 'Flow label', 20, () => '0x3f9a1'],
  ['payload_length', 'Payload length', 16, () => '1,280'],
  ['next_header', 'Next header', 8, () => 'TCP'],
  ['hop_limit', 'Hop limit', 8, () => '64'],
  ['source_address', 'Source address', 128, (address) => address],
  ['destination_address', 'Destination address', 128, () => '2001:db8::443'],
];
