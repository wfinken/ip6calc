export const MAC_STEPS = [
  ['Start with the MAC address', 'Six bytes, 48 bits, set when the device was made.'],
  ['Split it in half', 'The first half names the maker. The second half names the device.'],
  ['Slip ff:fe into the middle', 'Two fixed bytes stretch it to 64 bits.'],
  ['Flip the 7th bit', 'It marks the address as unique worldwide, or not.'],
  ['Add the prefix', 'Put fe80:: in front and the device has an address.'],
];
