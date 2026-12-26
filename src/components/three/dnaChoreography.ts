/**
 * The storyboard. The molecule stands still in its own space, its axis upright,
 * and a camera travels around it. Elements opt in with `data-dna-scene`; the rig
 * (`cameraRig.ts`) lines the shots up along the page and flies between them.
 *
 * Home page, as a film in five parts:
 *  1. Opening        hero, establish  close beside the headline, back to the whole
 *  2. Approach       approach → business   to an outer strand, round it, along it
 *  3. Inspection     inspect, therapeutic  base pairs, nodes and arms, tracking
 *  4. Orbit          segments        round to the other side while four steps play
 *  5. Reveal         distribution → contact   back out to the complete structure
 */
export interface CameraState {
  /** Camera distance from its target, in scene units. The molecule is 2.5 wide. */
  distance: number;
  /** Where along the axis it looks: -1 is the lower end, 1 the upper end. */
  height: number;
  /** How far the target sits off the axis, to the right as seen, in scene units. */
  aim: number;
  /** Radians above (+) or below (-) the target. */
  elevation: number;
  /** Where the target sits in the frame, as a fraction of it from the centre. */
  x: number;
  y: number;
  /** Lie of the molecule in the frame, in radians from upright. */
  tilt: number;
  /** Coverage over daylight and over night ground. */
  day: number;
  night: number;
}

export interface Shot extends CameraState {
  /** Radians travelled around the molecule on the way to this shot. */
  orbit: number;
  /** Slow move during the shot itself, while its copy is read. */
  drift: Partial<CameraState> & { orbit?: number };
  /** Screen height at which its block has arrived: 0 is the top edge. */
  at: number;
}

const shot = (s: Partial<Shot>): Shot => ({
  distance: 12, height: 0, aim: 0, elevation: 0.08, x: 0, y: 0, tilt: 0,
  day: 1, night: 1, orbit: 0.7, drift: {}, at: 0.24, ...s,
});

/** Beside copy: the camera stands back and only creeps round. */
const lane = (s: Partial<Shot>) => shot({ distance: 13.4, drift: { orbit: 0.22 }, ...s });

/**
 * Small screens: wider framing and fewer moves. The molecule is only shown at
 * full strength in `data-dna-window` openings, so shots in between just rest.
 */
const small = (s: Partial<Shot> = {}): Shot =>
  shot({
    distance: 14.5, x: 0.3, tilt: -0.2, day: 0.3, night: 0.35, orbit: 0.45, ...s,
  });

export const DNA_SHOTS: Record<string, { wide: Shot; compact: Shot }> = {
  /** 1a. Large and close beside the headline, cropped by the frame. */
  hero: {
    wide: shot({ distance: 9.6, height: 0.1, elevation: 0.3, x: 0.24, tilt: -0.42, orbit: 0 }),
    compact: small({ distance: 14, height: 0.08, x: 0.18, y: 0.2, tilt: -0.5, elevation: 0.3, night: 1, orbit: 0 }),
  },
  /** 1b. The copy has left: the structure spans the screen from corner to corner. */
  establish: {
    wide: shot({ distance: 13.2, elevation: 0.26, x: 0, y: 0, tilt: -1.08, orbit: 1, at: 0.1 }),
    compact: small({ distance: 19, x: 0, tilt: -0.52, elevation: 0.3, night: 1, orbit: 0.8, at: 0.3 }),
  },

  /** 2. In to one outer strand: its curve and its finish. */
  approach: {
    wide: shot({ distance: 7.4, height: 0.2, aim: -0.35, elevation: 0.34, x: 0.13, tilt: -0.34, orbit: 0.75, at: -0.05 }),
    compact: small({ distance: 10.5, x: 0, tilt: -0.42, elevation: 0.3 }),
  },
  introduction: { wide: shot({ distance: 10.6, height: 0.16, elevation: 0.2, x: 0.33, tilt: -0.14, orbit: 0.5, day: 0.85 }), compact: small() },
  story: { wide: lane({ height: 0.14, x: -0.045, tilt: -0.05, orbit: 0.55 }), compact: small() },
  /** Along the ladder: arms, bases and the bridges between them. */
  business: {
    wide: shot({ distance: 7.4, height: 0.3, elevation: -0.12, x: 0.27, tilt: 0.12, orbit: 0.7 }),
    compact: small(),
  },
  /**
   * Beside the four capabilities the camera tracks down the ladder in one lane,
   * a stretch and a part of a turn for each.
   */
  marketing: { wide: shot({ distance: 13.2, height: 0.2, x: 0.022, tilt: 0.04, orbit: 0.55 }), compact: small() },
  fulfilment: { wide: shot({ distance: 12.8, height: 0.07, elevation: 0.16, x: 0.022, tilt: 0.04, orbit: 0.75 }), compact: small() },
  wholesale: { wide: shot({ distance: 13.2, height: -0.06, x: 0.022, tilt: 0.03, orbit: 0.75 }), compact: small() },
  formulations: { wide: shot({ distance: 12.8, height: -0.18, elevation: 0.14, x: 0.022, tilt: 0.02, orbit: 0.75 }), compact: small() },

  /** 3. Inspection. Close enough to follow one pair from strand to strand. */
  inspect: {
    wide: shot({ distance: 4.7, height: -0.06, aim: 0.1, elevation: 0.36, x: 0.07, tilt: 0.2, orbit: 0.75, at: 0.04, drift: { height: 0.06, orbit: 0.15 } }),
    compact: small({ distance: 9, x: 0, tilt: 0.4, elevation: 0.32 }),
  },
  therapeutic: {
    wide: shot({ distance: 6.6, height: 0.2, elevation: 0.1, x: 0.315, tilt: 0.14, orbit: 0.5, night: 0.8 }),
    compact: small({ night: 0.25 }),
  },
  /** 4. A quarter turn round to the far side, one step for each segment. */
  segments: {
    wide: shot({ distance: 9.6, height: 0.22, elevation: 0.3, x: 0.43, tilt: 0.08, orbit: 0.4, at: 0, night: 0.6, drift: { orbit: 1.5, elevation: -0.5, height: -0.3 } }),
    compact: small({ night: 0.2 }),
  },

  /** Up from below, then back to a medium view. */
  emerge: {
    wide: shot({ distance: 7.8, height: -0.16, elevation: -0.42, x: 0.13, tilt: -0.24, orbit: 0.5, at: -0.05 }),
    compact: small({ distance: 10.5, x: 0, tilt: -0.42, elevation: -0.25 }),
  },
  brands: { wide: shot({ distance: 10, height: -0.1, elevation: -0.12, x: 0.28, tilt: -0.14, orbit: 0.5 }), compact: small() },
  names: { wide: lane({ height: -0.04, x: 0.12, tilt: -0.04, orbit: 0.5, day: 0.75, drift: { orbit: 0.4 } }), compact: small() },

  /** 5. Back out: the complete structure stands beside the map. */
  distribution: { wide: shot({ distance: 17, height: 0.05, elevation: 0.1, x: 0.455, tilt: 0.04, orbit: 0.5, day: 0.8, drift: { orbit: 0.3 } }), compact: small() },
  /** The complete structure again, alone on the page. */
  reveal: {
    wide: shot({ distance: 13.6, elevation: 0.24, x: 0, tilt: -1.04, orbit: 0.6, at: 0 }),
    compact: small({ distance: 13, x: 0, tilt: -0.5 }),
  },
  /** Laid between the two statements. */
  mission: {
    wide: shot({ distance: 14, elevation: 0.12, x: 0.17, y: -0.08, tilt: -0.86, orbit: 0.35, drift: { orbit: 0.3, x: -0.45, y: -0.14 } }),
    compact: small({ night: 0.3 }),
  },
  contact: {
    wide: shot({ distance: 16.5, elevation: 0.12, x: 0, y: -0.35, tilt: -1.5, orbit: 0.35 }),
    compact: small({ night: 0.3 }),
  },
  /** Rises to stay in view above the footer at the very end of the page. */
  rest: {
    wide: shot({ distance: 15.5, elevation: 0.12, x: 0, y: 0.28, tilt: -1.54, orbit: 0.2, at: 0.6 }),
    compact: small({ night: 0.3 }),
  },

  /** Small-screen openings between blocks of copy. */
  window: { wide: shot({ x: 0.3 }), compact: small({ distance: 12, x: 0, tilt: 0.4, elevation: 0.2 }) },
  "window-b": { wide: shot({ x: 0.3 }), compact: small({ distance: 11, x: 0, tilt: -0.4, elevation: -0.2 }) },

  none: { wide: shot({ distance: 14, x: 0.62, day: 0, night: 0 }), compact: small({ night: 0 }) },
};
