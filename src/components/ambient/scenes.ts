/**
 * The light plot. Every stretch of the page has a composition of its own, made
 * of a few very large lights that stand at or beyond the edges of the frame, so
 * that no one ever sees a shape, only where the light comes from. `shade` is the
 * opposite: a darker field that keeps the ground behind the words quiet and
 * gives the lights an edge to fall away against.
 *
 * Lights are painted in this order. Small screens leave out the fourth.
 */
export const TONES = {
  // over night
  royal: "20 66 176",
  slate: "58 90 138",
  steel: "92 122 164",
  ice: "158 188 228",
  shade: "6 13 30",
  // over daylight
  frost: "203 218 238",
  haze: "182 200 224",
  mist: "224 230 237",
  warm: "249 242 228",
  pearl: "253 253 252",
} as const;

export type Tone = keyof typeof TONES;

export interface Light {
  tone: Tone;
  /** Centre, in % of the screen. */
  x: number;
  y: number;
  /** Size, in % of the screen's width and height. */
  w: number;
  h: number;
  /** Lie, in degrees. */
  r: number;
  /** Strength as its stretch of the page arrives, and as it leaves. */
  o: readonly [number, number];
  /** Travel over that same stretch, in % of the screen's width and height. */
  go?: readonly [number, number];
}

export interface Scene {
  lights: readonly Light[];
  /** How far things wander by themselves: 1 is the home page. */
  life: number;
}

const light = (
  tone: Tone,
  [x, y]: readonly [number, number],
  [w, h]: readonly [number, number],
  r: number,
  o: readonly [number, number],
  go?: readonly [number, number]
): Light => ({ tone, x, y, w, h, r, o, go });

export const SCENES = {
  /* ---------- Night ---------- */

  /** Home. Royal blue high on the right, behind the molecule; slate rises to meet the dawn. */
  hero: {
    life: 1,
    lights: [
      light("royal", [98, 26], [120, 130], -26, [0.68, 0.36], [-34, 22]),
      light("slate", [-4, 98], [120, 96], 16, [0.55, 0.85], [16, -34]),
      light("shade", [30, 40], [84, 70], 28, [0.7, 0.25], [-8, -20]),
      light("ice", [64, 112], [110, 50], -12, [0.2, 0.34], [-14, -26]),
    ],
  },
  /** Home, therapeutic segments. One cool sidelight that crosses over while the four play. */
  laboratory: {
    life: 0.7,
    lights: [
      light("slate", [102, 84], [116, 130], 22, [0.72, 0.62], [-10, -56]),
      light("royal", [-8, 8], [104, 104], -18, [0.42, 0.46], [10, 74]),
      light("shade", [40, 50], [90, 70], 8, [0.5, 0.5]),
    ],
  },
  /** Home, mission to contact. Opens wide, then settles low for the invitation. */
  horizon: {
    life: 0.8,
    lights: [
      light("royal", [88, 98], [150, 120], -14, [0.74, 0.6], [-26, 14]),
      light("slate", [2, 0], [110, 90], 24, [0.75, 0.5], [10, -10]),
      light("shade", [26, 48], [86, 74], -20, [0.45, 0.6]),
      light("steel", [104, 40], [70, 96], 12, [0.26, 0.1], [6, 30]),
    ],
  },
  /** Business. Deeper and more even, so the photograph and the line lead. */
  operations: {
    life: 0.6,
    lights: [
      light("royal", [18, 116], [130, 96], 10, [0.5, 0.4], [16, -10]),
      light("shade", [58, 8], [130, 80], -12, [0.7, 0.55]),
      light("slate", [-8, 24], [70, 90], -24, [0.4, 0.5], [4, 20]),
    ],
  },
  /** Therapeutics. Light from straight above, as over a bench. */
  bench: {
    life: 0.55,
    lights: [
      light("slate", [50, -6], [150, 110], 0, [0.85, 0.65], [0, 8]),
      light("royal", [108, 96], [84, 110], -20, [0.38, 0.5], [-10, -34]),
      light("shade", [24, 66], [90, 70], 14, [0.4, 0.45], [30, 0]),
    ],
  },
  /** Distribution. Balanced blue-grey, a little brighter around the map. */
  territory: {
    life: 0.55,
    lights: [
      light("steel", [74, 48], [92, 120], 18, [0.34, 0.28], [-8, 12]),
      light("slate", [6, 108], [110, 84], -10, [0.55, 0.5], [10, -16]),
      light("shade", [18, 26], [86, 84], 22, [0.5, 0.6]),
    ],
  },
  /** The end of an inner page and the footer. */
  evening: {
    life: 0.45,
    lights: [
      light("royal", [92, 8], [110, 110], -20, [0.42, 0.34], [-12, 14]),
      light("slate", [4, 104], [90, 80], 14, [0.36, 0.46], [8, -10]),
    ],
  },

  /* ---------- Daylight ---------- */

  /** Home, introduction. The first morning light, warm where it lands. */
  morning: {
    life: 0.8,
    lights: [
      light("frost", [100, 16], [110, 120], -22, [0.95, 0.75], [-16, 30]),
      light("warm", [10, 78], [110, 90], 16, [0.7, 0.9], [14, -14]),
      light("haze", [70, 116], [96, 60], -8, [0.35, 0.5], [-20, -12]),
    ],
  },
  /** Business in daylight. Cool and level, stronger towards the outside. */
  workshop: {
    life: 0.6,
    lights: [
      light("haze", [-8, 40], [76, 130], 10, [0.55, 0.45], [6, 20]),
      light("mist", [70, 96], [140, 100], -12, [0.9, 0.9], [-10, -20]),
      light("pearl", [64, 18], [90, 70], 18, [0.8, 0.6], [-12, 16]),
    ],
  },
  /** Brands. Barely there: a neutral room for the product pictures. */
  gallery: {
    life: 0.45,
    lights: [
      light("mist", [104, 60], [90, 130], 14, [0.7, 0.7], [-6, -16]),
      light("pearl", [30, 20], [100, 80], -16, [0.8, 0.8], [10, 20]),
    ],
  },
  /** Distribution in daylight. An even blue-grey either side of the map. */
  survey: {
    life: 0.5,
    lights: [
      light("mist", [50, 54], [170, 130], 0, [0.95, 0.95]),
      light("haze", [106, 22], [80, 110], -18, [0.42, 0.5], [-8, 26]),
      light("frost", [-8, 92], [90, 100], 18, [0.6, 0.5], [8, -22]),
    ],
  },
  /** About. The lightest and calmest: ivory warmth against cool window light. */
  daylight: {
    life: 0.6,
    lights: [
      light("frost", [102, 10], [120, 110], -20, [0.85, 0.7], [-22, 34]),
      light("warm", [2, 86], [120, 96], 14, [0.95, 0.8], [18, -20]),
      light("pearl", [44, 48], [80, 70], 24, [0.6, 0.5]),
    ],
  },
  /** Contact. Plain, with next to no movement. */
  stillness: {
    life: 0.3,
    lights: [
      light("frost", [104, 92], [110, 110], -16, [0.7, 0.8], [-4, -8]),
      light("warm", [4, 8], [100, 90], 12, [0.8, 0.7]),
    ],
  },
} satisfies Record<string, Scene>;

export type SceneName = keyof typeof SCENES;
