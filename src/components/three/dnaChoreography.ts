/**
 * The storyboard. The molecule stands still in its own space, its axis upright,
 * and a camera travels around it. Elements opt in with `data-dna-scene`; the rig
 * (`cameraRig.ts`) lines the shots up along the page and flies between them.
 *
 * Home page, as a film in five parts:
 *  1. Discovery      hero → approach  a close-up, then one long pull back to the whole
 *  2. Tracking       introduction → formulations   slowly down the ladder, upright
 *  3. Inspection     inspect, therapeutic  the one close-up: base pairs, nodes
 *  4. Orbit          segments        a slow part of a turn while four steps play
 *  5. Reveal         distribution → contact   back out to the complete structure
 *
 * Shots are control points of one long curve, not stops. To keep it calm:
 *  - neighbours that are under a screen apart differ in one thing, not in four;
 *  - zoom, height and roll go one way for several shots before they turn back;
 *  - all orbits together stay under one full turn, always in the same direction.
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
  /** The camera's vertical angle of view, in degrees: more is deeper perspective. */
  lens: number;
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
  /**
   * Fill the screen with the complete molecule, corner to corner. `distance`,
   * `x`, `y` and `tilt` are then worked out from its real size and the window
   * (`fillFrame` in cameraRig.ts), and the camera passes exactly through this
   * framing.
   */
  fill?: boolean;
}

const shot = (s: Partial<Shot>): Shot => ({
  distance: 12, height: 0, aim: 0, elevation: 0.08, x: 0, y: 0, tilt: 0, lens: 30,
  day: 1, night: 1, orbit: 0.7, drift: {}, at: 0.24, ...s,
});

/** Beside copy: the camera stands back and only creeps round. */
const lane = (s: Partial<Shot>) => shot({ distance: 13.4, drift: { orbit: 0.1 }, ...s });

/**
 * Small screens: wider framing and fewer moves. The molecule is only shown at
 * full strength in `data-dna-window` openings, so shots in between just rest.
 */
const small = (s: Partial<Shot> = {}): Shot =>
  shot({
    distance: 14.5, x: 0.3, tilt: -0.2, day: 0.3, night: 0.35, orbit: 0.22, ...s,
  });

export const DNA_SHOTS: Record<string, { wide: Shot; compact: Shot }> = {
  /** 1a. Already close beside the headline, cropped by the frame. */
  hero: {
    wide: shot({ distance: 7.4, height: 0.1, elevation: 0.32, x: 0.26, tilt: -0.42, orbit: 0 }),
    compact: small({ distance: 14, height: 0.08, x: 0.18, y: 0.2, tilt: -0.5, elevation: 0.3, night: 1, orbit: 0 }),
  },
  /** 1b. The copy leaves and the camera is at the strand: its finish, its bonds. */
  macro: {
    wide: shot({ distance: 3.5, height: 0.12, aim: 0.2, elevation: 0.34, x: 0.1, tilt: -0.5, orbit: 0.2, at: 0.4 }),
    compact: small({ distance: 10, height: 0.08, x: 0.08, y: 0.08, tilt: -0.5, elevation: 0.3, night: 1, orbit: 0.18, at: 0.5 }),
  },
  /** 1c. One long pull back, a little way round: a three-quarter view. */
  establish: {
    wide: shot({ distance: 8.8, height: 0.05, elevation: 0.33, x: 0.06, tilt: -0.8, orbit: 0.4, at: -0.3 }),
    compact: small({ distance: 14.5, x: 0.04, tilt: -0.5, elevation: 0.4, night: 1, orbit: 0.3, at: 0.2 }),
  },
  /**
   * 1d. The complete structure, filling the screen. It is eight times as long as
   * it is wide, so from the side it can only be a thin band. The camera comes to
   * one end instead and looks along it through a wider lens: that end is large
   * and seen from the side, the other runs off into depth.
   */
  approach: {
    wide: shot({ fill: true, height: 0.6, elevation: 0.7, lens: 46, orbit: 0.34, at: 0.3 }),
    compact: small({ fill: true, height: 0.6, elevation: 1, lens: 38, night: 1, day: 0.5, orbit: 0.3, at: 0.4 }),
  },
  /** 2. It stands up and steps aside: from here on the copy leads. */
  introduction: { wide: shot({ distance: 14.6, height: 0.08, elevation: 0.18, x: 0.27, tilt: -0.26, orbit: 0.2, day: 0.85 }), compact: small() },
  story: { wide: lane({ height: 0.14, elevation: 0.1, x: -0.045, tilt: -0.04, orbit: 0.22 }), compact: small() },
  /** Along the ladder: arms, bases and the bridges between them. */
  business: {
    wide: shot({ distance: 11.8, height: 0.15, elevation: 0.04, x: 0.15, tilt: 0.03, orbit: 0.22 }),
    compact: small(),
  },
  /**
   * Beside the four capabilities the camera tracks down the ladder in one lane,
   * a short stretch for each.
   */
  marketing: { wide: shot({ distance: 13.2, height: 0.12, x: 0.022, tilt: 0.04, orbit: 0.2 }), compact: small() },
  fulfilment: { wide: shot({ distance: 13, height: 0.05, elevation: 0.09, x: 0.022, tilt: 0.04, orbit: 0.3 }), compact: small() },
  wholesale: { wide: shot({ distance: 13, height: -0.03, elevation: 0.1, x: 0.022, tilt: 0.04, orbit: 0.3 }), compact: small() },
  formulations: { wide: shot({ distance: 12.6, height: -0.1, elevation: 0.14, x: 0.022, tilt: 0.05, orbit: 0.3 }), compact: small() },

  /** 3. Inspection. Close enough to follow one pair from strand to strand. */
  inspect: {
    wide: shot({ distance: 6, height: -0.06, elevation: 0.27, x: 0.07, tilt: 0.15, orbit: 0.36, at: 0.04 }),
    compact: small({ distance: 10.5, x: 0.04, tilt: 0.24, elevation: 0.26 }),
  },
  therapeutic: {
    wide: shot({ distance: 7, height: 0.02, elevation: 0.24, x: 0.28, tilt: 0.14, orbit: 0.24, night: 0.8 }),
    compact: small({ night: 0.25 }),
  },
  /** 4. A slow part of a turn, one step for each segment. */
  segments: {
    wide: shot({ distance: 9.4, height: 0.06, elevation: 0.2, x: 0.41, tilt: 0.08, orbit: 0.26, at: 0, night: 0.6, drift: { orbit: 0.55, elevation: -0.26, height: -0.12 } }),
    compact: small({ night: 0.2 }),
  },

  /** Up from below, then back to a medium view. */
  emerge: {
    wide: shot({ distance: 9.2, height: -0.1, elevation: -0.18, x: 0.2, tilt: -0.08, orbit: 0.36, at: -0.05 }),
    compact: small({ distance: 12, x: 0.04, tilt: -0.3, elevation: -0.12 }),
  },
  brands: { wide: shot({ distance: 10.4, height: -0.08, elevation: -0.08, x: 0.25, tilt: -0.08, orbit: 0.2 }), compact: small() },
  names: { wide: lane({ height: -0.05, elevation: 0.02, x: 0.13, tilt: -0.05, orbit: 0.22, day: 0.75 }), compact: small() },

  /** 5. Back out: the complete structure stands beside the map. */
  distribution: { wide: shot({ distance: 16.5, height: 0, elevation: 0.1, x: 0.43, tilt: -0.04, orbit: 0.26, day: 0.8, drift: { orbit: 0.12 } }), compact: small() },
  /** The complete structure again, alone on the page. */
  reveal: {
    wide: shot({ distance: 14, elevation: 0.17, x: 0.06, tilt: -0.74, orbit: 0.32, at: 0 }),
    compact: small({ distance: 13, x: 0, tilt: -0.5 }),
  },
  /** Laid between the two statements. */
  mission: {
    wide: shot({ distance: 14.2, elevation: 0.14, x: 0.12, y: -0.14, tilt: -0.96, orbit: 0.2 }),
    compact: small({ night: 0.3 }),
  },
  contact: {
    wide: shot({ distance: 15.8, elevation: 0.12, x: 0, y: -0.36, tilt: -1.46, orbit: 0.22, at: 0.5 }),
    compact: small({ night: 0.3 }),
  },
  /** Rises to stay in view above the footer at the very end of the page. */
  rest: {
    wide: shot({ distance: 15.5, elevation: 0.12, x: 0, y: 0.24, tilt: -1.54, orbit: 0.1, at: 0.6 }),
    compact: small({ night: 0.3 }),
  },

  /** Small-screen openings between blocks of copy. */
  window: { wide: shot({ x: 0.3 }), compact: small({ distance: 12, x: 0.04, tilt: 0.24, elevation: 0.18 }) },
  "window-b": { wide: shot({ x: 0.3 }), compact: small({ distance: 12, x: 0.04, tilt: -0.3, elevation: -0.08 }) },

  none: { wide: shot({ distance: 14, x: 0.62, day: 0, night: 0 }), compact: small({ night: 0 }) },
};
