import type * as THREE from "three";

/** What the page tells the shaders, shared by everything in the scene. */
export const MAX_BANDS = 3;
export const MAX_CLEAR = 16;
export interface DnaUniforms {
  /**
   * Night ground on screen, as (end, start) of the passage below and (start,
   * end) of the passage above, in drawing-buffer pixels from the bottom.
   */
  uNight: { value: THREE.Vector4[] };
  /** Openings in the copy where the molecule is always at full strength. */
  uWindow: { value: THREE.Vector4[] };
  /** Blocks of text as (left, bottom, right, top). The molecule recedes behind them. */
  uClear: { value: THREE.Vector4[] };
  /** How many of those are in use, so no pixel tests the empty ones. */
  uClearCount: { value: number };
  uFeather: { value: number };
  /** What is left of it right behind the words. */
  uRecede: { value: number };
  /** Coverage outside those openings, over (day, night) ground. */
  uCover: { value: THREE.Vector2 };
  uIntro: { value: number };
  /** Where the energy in the bonds is, along the axis from -1 to 1. */
  uWave: { value: number };
  /** Size of the drawing buffer. */
  uScreen: { value: THREE.Vector2 };
  /** Pixels a scene unit covers at a distance of one. */
  uPixels: { value: number };
  /** View-space distance to the helix axis, for the depth cue. */
  uAxisDepth: { value: number };
  uDepthRange: { value: number };
}
