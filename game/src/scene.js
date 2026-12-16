// Deterministic scene building: the same seed always grows the same street,
// so both panels share one truth and only the eight chosen lies disagree.
import { DIFFS_PER_ZONE, LIE_KINDS, PROP_COLORS, PROP_TYPES } from "./zones.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Props live on four "shelves" of the street so the scene reads as a place,
// not confetti: rooftops, hanging row, stall counters and the cobbles.
const SHELVES = [
  { y: 0.16, n: 7, s: 0.82 },
  { y: 0.36, n: 8, s: 1.0 },
  { y: 0.58, n: 8, s: 1.12 },
  { y: 0.82, n: 7, s: 1.28 },
];

export function buildScene(zone) {
  const rnd = mulberry32(zone.seed);
  const props = [];
  let id = 0;
  for (const shelf of SHELVES) {
    for (let i = 0; i < shelf.n; i++) {
      const x = 0.07 + (0.86 * (i + 0.5)) / shelf.n + (rnd() - 0.5) * 0.035;
      props.push({
        id: id++,
        x,
        y: shelf.y + (rnd() - 0.5) * 0.045,
        scale: shelf.s * (0.86 + rnd() * 0.3),
        type: PROP_TYPES[Math.floor(rnd() * PROP_TYPES.length)],
        color: PROP_COLORS[Math.floor(rnd() * PROP_COLORS.length)],
        symbol: Math.floor(rnd() * 4),
        flip: rnd() > 0.5 ? 1 : -1,
      });
    }
  }
  // Choose lies spread across shelves and columns so the hunt scans the
  // whole picture instead of camping in one corner.
  const diffs = [];
  const used = new Set();
  const order = props.map((p) => p.id).sort(() => rnd() - 0.5);
  for (const pid of order) {
    if (diffs.length >= DIFFS_PER_ZONE) break;
    const p = props[pid];
    const cell = `${Math.floor(p.x * 4)}:${Math.floor(p.y * 3)}`;
    if (used.has(cell) && diffs.length < 6) continue;
    used.add(cell);
    diffs.push({ propId: pid, kind: LIE_KINDS[diffs.length], x: p.x, y: p.y, r: 0.062 });
  }
  return { props, diffs };
}

// How the right-hand picture lies about one prop.
export function liedProp(prop, lie) {
  if (!lie) return prop;
  const p = { ...prop };
  if (lie.kind === "vanish") p.hidden = true;
  if (lie.kind === "recolor") {
    const i = PROP_COLORS.indexOf(prop.color);
    p.color = PROP_COLORS[(i + 5) % PROP_COLORS.length];
  }
  if (lie.kind === "symbol") p.symbol = (prop.symbol + 2) % 4;
  if (lie.kind === "flip") p.flip = -prop.flip;
  if (lie.kind === "grow") p.scale = prop.scale * 1.5;
  if (lie.kind === "shrink") p.scale = prop.scale * 0.58;
  if (lie.kind === "stripes") p.stripes = true;
  return p;
}

export function lieFor(diffs, propId) {
  return diffs.find((d) => d.propId === propId) || null;
}
