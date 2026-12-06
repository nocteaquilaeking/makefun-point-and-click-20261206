// random.js — one job: a tiny seeded random generator so staged screenshots
// and scattered details (stars, rain, foam) are identical on every run.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pre-rolled scatter points for one scene, stable for a given seed.
export function scatter(seed, count, x0, y0, x1, y1) {
  const rnd = mulberry32(seed);
  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({ x: x0 + rnd() * (x1 - x0), y: y0 + rnd() * (y1 - y0), r: rnd() });
  }
  return pts;
}
