import { IPv6Address } from './ipv6';

// Storage can be blocked or full. The calculator works without it.
export function load(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch { /* Not saved. */ }
}

const FAVORITES = 'ipv6_favorites';

export function loadFavorites() {
  try {
    const list = JSON.parse(load(FAVORITES));
    return list.filter(({ address, cidr }) =>
      IPv6Address.isValid(address) && Number.isInteger(cidr) && cidr >= 0 && cidr <= 128);
  } catch {
    return [];
  }
}

export const saveFavorites = (list) => save(FAVORITES, JSON.stringify(list));
