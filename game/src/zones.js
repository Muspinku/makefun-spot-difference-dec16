// Eight hand-tuned zones: one city, eight moods, eight lies hidden in each pair.
export const DIFFS_PER_ZONE = 8;
export const TOTAL_DIFFS = 64;

export const ZONES = [
  {
    name: "Lantern Market", tag: "warm stalls, warmer lies", seconds: 105, seed: 1103,
    sky: ["#1b1450", "#6d2158", "#ff8a5c"], far: "#2a1c5e", mid: "#3d2368",
    ground: "#241445", stall: "#7c2d4e", awning: ["#ffcf5c", "#ff6b6b"],
    accent: "#ffd166", accent2: "#2dd4bf", ink: "#fff3d6",
  },
  {
    name: "Clockwork Garden", tag: "gears grow on vines here", seconds: 100, seed: 2207,
    sky: ["#062b33", "#0d5c55", "#7fe0b2"], far: "#0a3d42", mid: "#10544c",
    ground: "#07302e", stall: "#14524a", awning: ["#a7f3d0", "#f59e0b"],
    accent: "#fbbf24", accent2: "#67e8f9", ink: "#ecfdf5",
  },
  {
    name: "Coral Observatory", tag: "the sea keeps the stars", seconds: 100, seed: 3311,
    sky: ["#041e42", "#075985", "#38bdf8"], far: "#08335e", mid: "#0b4a73",
    ground: "#062a4a", stall: "#0e4d64", awning: ["#fda4af", "#fde68a"],
    accent: "#fda4af", accent2: "#fde68a", ink: "#e0f2fe",
  },
  {
    name: "Snow Tram Depot", tag: "every bell rings twice", seconds: 95, seed: 4417,
    sky: ["#172554", "#3b5bdb", "#bae6fd"], far: "#24356e", mid: "#30488c",
    ground: "#1e2a52", stall: "#334155", awning: ["#f8fafc", "#ef4444"],
    accent: "#fca5a5", accent2: "#fde68a", ink: "#eff6ff",
  },
  {
    name: "Ember Bakery Row", tag: "fresh bread, stale alibis", seconds: 95, seed: 5521,
    sky: ["#2b0a12", "#7f1d2d", "#fb923c"], far: "#451423", mid: "#5f1d2b",
    ground: "#33101b", stall: "#6d28d9", awning: ["#fde68a", "#fb7185"],
    accent: "#fdba74", accent2: "#a5b4fc", ink: "#fff7ed",
  },
  {
    name: "Violet Aviary", tag: "birds that borrow colours", seconds: 90, seed: 6637,
    sky: ["#2e1065", "#6d28d9", "#f0abfc"], far: "#3b1478", mid: "#4c1d95",
    ground: "#2a0a52", stall: "#581c87", awning: ["#67e8f9", "#f0abfc"],
    accent: "#f0abfc", accent2: "#67e8f9", ink: "#faf5ff",
  },
  {
    name: "Golden Canal", tag: "reflections refuse to match", seconds: 90, seed: 7741,
    sky: ["#111827", "#854d0e", "#facc15"], far: "#292018", mid: "#453213",
    ground: "#1c1508", stall: "#713f12", awning: ["#fef08a", "#22d3ee"],
    accent: "#fde047", accent2: "#22d3ee", ink: "#fefce8",
  },
  {
    name: "Midnight Carnival", tag: "the last lie wears a mask", seconds: 85, seed: 8849,
    sky: ["#090014", "#4a044e", "#db2777"], far: "#210433", mid: "#38084a",
    ground: "#180326", stall: "#701a3d", awning: ["#f472b6", "#38bdf8"],
    accent: "#f9a8d4", accent2: "#fde68a", ink: "#fdf2f8",
  },
];

export const PROP_COLORS = [
  "#ffd166", "#ff6b6b", "#2dd4bf", "#67e8f9", "#f0abfc",
  "#a7f3d0", "#fda4af", "#fde68a", "#93c5fd", "#fdba74",
];

export const PROP_TYPES = [
  "lantern", "sign", "cat", "clock", "plant", "balloon",
  "crate", "umbrella", "bottle", "flag", "bird", "teapot",
];

export const LIE_KINDS = [
  "recolor", "vanish", "symbol", "flip", "grow", "stripes", "shrink", "recolor",
];

export function zoneLabel(index) {
  return `ZONE ${index + 1}/8 · ${ZONES[index].name.toUpperCase()}`;
}
