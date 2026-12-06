// inventory.js — one job: what Mara carries, and how each item looks.
// Items are plain data; drawing lives in render.js.

export const ITEMS = {
  lantern: { id: 'lantern', name: 'Storm lantern', verb: 'Light', desc: 'A brass storm lantern. Its flame reveals what the dark hides.' },
  key: { id: 'key', name: 'Brass key', verb: 'Use', desc: 'An old brass key, hidden under the cottage rug.' },
  oilcan: { id: 'oilcan', name: 'Oil can', verb: 'Pour', desc: 'A battered oil can. Empty, it is just tin; full, it is light.' },
  crank: { id: 'crank', name: 'Clockwork crank', verb: 'Wind', desc: 'The crank that winds the lamp’s clockwork.' },
  compass: { id: 'compass', name: 'Brass compass', verb: 'Look', desc: 'A sailor’s compass, found in the rocks. Its needle points home.' },
};

export function createInventory() {
  return { items: [], selected: null };
}

export function hasItem(inv, id) {
  return inv.items.some((it) => it.id === id);
}

export function addItem(inv, id) {
  if (!hasItem(inv, id)) inv.items.push({ id, ...ITEMS[id] });
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((it) => it.id !== id);
  if (inv.selected === id) inv.selected = null;
}

export function selectItem(inv, id) {
  inv.selected = inv.selected === id ? null : id;
}
