import * as THREE from "three";
import { createTimeline, type Timeline } from "animejs";
import { DNA_SHOTS, type CameraState, type Shot } from "./dnaChoreography";
import { DNA_SIZE } from "./dnaModel";

/** Screens of scrolling a move between two shots takes, when there is room. */
const TRAVEL = 1.8;
/** A shot shorter than this is flown through instead of held. */
const MIN_HOLD = 0.6;
/**
 * Screens of scrolling over which every change of speed or direction is spread.
 * More is calmer, less keeps closer to each shot.
 */
const GLIDE = 1.5;
/** Points of the path per screen. In between them it is a Catmull-Rom curve. */
const POINTS = 24;
/** Everything interpolated. Distance is kept as a logarithm: an even dolly. */
export type Pose = CameraState & { azimuth: number };
export const POSE_KEYS = [
  "distance", "height", "aim", "elevation", "azimuth", "x", "y", "tilt", "lens", "day", "night",
] as const satisfies readonly (keyof Pose)[];

interface Key {
  at: number;
  shot: string;
  pose: Pose;
  /** The smoothed path has to pass through this pose, not just near it. */
  exact?: boolean;
}

export type Track = Key[];

const toPose = (s: CameraState, azimuth: number): Pose => ({ ...s, distance: Math.log(s.distance), azimuth });

/** Shots are framed for 16:10. In a narrower window the camera stands back. */
export const standBack = (width: number, height: number) =>
  Math.log(Math.max(1, (1.6 * height) / width));

/** The part of the picture a filling shot may use, in pixels from each edge. */
export interface Frame {
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * Distance, lie and place in the frame at which the complete molecule, seen from
 * the direction of the shot, just fills the free part of the picture. It is
 * measured as the cylinder it occupies, so the result holds from every side.
 */
function fillFrame(shot: Shot, frame: Frame): Partial<CameraState> & { distance: number } {
  const { width, height } = frame;
  const half = DNA_SIZE.length / 2;
  const zoom = 1 / Math.tan(THREE.MathUtils.degToRad(shot.lens / 2));
  const [sinE, cosE] = [Math.sin(shot.elevation), Math.cos(shot.elevation)];
  const bounds = (distance: number, tilt: number) => {
    const [sinT, cosT] = [Math.sin(tilt), Math.cos(tilt)];
    const b = { left: Infinity, right: -Infinity, bottom: Infinity, top: -Infinity, near: Infinity };
    for (const end of [-half, half])
      for (let a = 0; a < 24; a++) {
        const x = DNA_SIZE.radius * Math.cos((a * Math.PI) / 12);
        const z = DNA_SIZE.radius * Math.sin((a * Math.PI) / 12);
        const y = end - shot.height * half;
        const depth = distance - y * sinE - z * cosE;
        const up = y * cosE - z * sinE;
        // Fractions of the picture's height, from its centre.
        const u = ((x * cosT - up * sinT) / depth) * zoom * 0.5;
        const v = ((x * sinT + up * cosT) / depth) * zoom * 0.5;
        b.near = Math.min(b.near, depth);
        b.left = Math.min(b.left, u);
        b.right = Math.max(b.right, u);
        b.bottom = Math.min(b.bottom, v);
        b.top = Math.max(b.top, v);
      }
    return b;
  };
  const wide = (width - frame.left - frame.right) / height;
  const high = (height - frame.top - frame.bottom) / height;
  let best = { share: 0, distance: 0, tilt: 0 };
  // From upright to lying: the best lie uses the width and the height fully.
  for (let tilt = 0; tilt > -1.5; tilt -= 0.03) {
    let [near, far] = [1, 100];
    for (let i = 0; i < 22; i++) {
      const middle = (near + far) / 2;
      const b = bounds(middle, tilt);
      if (b.near < 1 || b.right - b.left > wide || b.top - b.bottom > high) near = middle;
      else far = middle;
    }
    const b = bounds(far, tilt);
    const share = Math.min((b.right - b.left) / wide, (b.top - b.bottom) / high);
    if (share > best.share) best = { share, distance: far, tilt };
  }
  const b = bounds(best.distance, best.tilt);
  return {
    distance: best.distance,
    tilt: best.tilt,
    x: ((frame.left - frame.right) / 2 - ((b.left + b.right) / 2) * height) / width,
    y: (frame.bottom - frame.top) / 2 / height - (b.bottom + b.top) / 2,
  };
}

/**
 * Lines the shots up along the page. Each one becomes an arrival and, where its
 * block is tall enough, a departure, with its slow drift in between.
 */
export function buildTrack(scenes: HTMLElement[], size: "wide" | "compact", frame: Frame): Track {
  const vh = window.innerHeight;
  const end = Math.max(1, document.documentElement.scrollHeight - vh);
  const stops: { name: string; shot: Shot; at: number }[] = [];
  scenes.forEach((el) => {
    const name = el.dataset.dnaScene ?? "";
    let shot = DNA_SHOTS[name]?.[size];
    const rect = el.getBoundingClientRect();
    if (shot?.fill) {
      const fit = fillFrame(shot, frame);
      // The view adds this again for every shot.
      if (size === "wide") fit.distance /= Math.exp(standBack(frame.width, frame.height));
      shot = { ...shot, ...fit };
    }
    if (!shot || (stops.length && !rect.height)) return;
    const at = stops.length ? rect.top + window.scrollY - shot.at * vh : 0;
    const last = stops[stops.length - 1];
    // Two shots never share a moment, and the final one is always reached.
    stops.push({ name, shot, at: last ? Math.max(last.at + vh * 0.3, Math.min(at, end)) : 0 });
  });
  if (!stops.length) stops.push({ name: "none", shot: DNA_SHOTS.none[size], at: 0 });

  const track: Track = [];
  let azimuth = 0.5;
  stops.forEach(({ name, shot, at }, i) => {
    const next = stops[i + 1];
    const leave = next ? next.at - TRAVEL * vh : at;
    const holds = leave - at > MIN_HOLD * vh;
    if (i) azimuth += shot.orbit;
    const push = (when: number, share: number) => {
      const { orbit = 0, ...drift } = shot.drift;
      const state = { ...shot };
      for (const k of Object.keys(drift) as (keyof CameraState)[])
        state[k] = shot[k] + (drift[k] ?? 0) * share;
      const pose = toPose(state, azimuth + orbit * share);
      track.push({ at: when, shot: name, pose, exact: shot.fill });
      return orbit * share;
    };
    push(at, 0);
    if (holds) azimuth += push(leave, 1);
  });
  return track;
}

/**
 * One property along the whole page. The shots are control points: the camera
 * passes between them at an even speed, and three moving averages, one after the
 * other, round every corner into a long curve (the same curve a cubic B-spline
 * gives). Speed, direction and acceleration are all continuous, nothing can
 * overshoot, and nothing is faster than the move strictly needs.
 *
 * The averages look as far ahead as behind on the page, never at time, so this
 * adds no delay: it is the path that is smooth, not the following of it.
 */
function smooth(track: Track, key: keyof Pose, count: number, step: number): Float64Array {
  let line: Float64Array = new Float64Array(count);
  let k = 0;
  for (let i = 0; i < count; i++) {
    const at = track[0].at + i * step;
    while (k < track.length - 2 && track[k + 1].at <= at) k++;
    const a = track[k];
    const b = track[k + 1] ?? a;
    const t = b.at > a.at ? Math.min(1, (at - a.at) / (b.at - a.at)) : 0;
    line[i] = a.pose[key] + (b.pose[key] - a.pose[key]) * t;
  }
  const reach = Math.round((GLIDE * POINTS) / 6);
  for (let pass = 0; pass < 3; pass++) {
    const next = new Float64Array(count);
    for (let i = 0; i < count; i++) {
      let sum = 0;
      for (let j = i - reach; j <= i + reach; j++)
        sum += line[Math.max(0, Math.min(count - 1, j))];
      next[i] = sum / (2 * reach + 1);
    }
    line = next;
  }
  return line;
}

/**
 * The path of one property. Smoothing rounds a shot off towards its neighbours;
 * where a framing is exact, its control point is moved out by as much as the
 * curve fell short. The curve is linear in its points, so one step is enough.
 */
function curve(track: Track, key: keyof Pose, count: number, step: number): Float64Array {
  const line = smooth(track, key, count, step);
  const i = track.findIndex((point) => point.exact);
  if (i < 0 || key === "day" || key === "night") return line;
  const at = (track[i].at - track[0].at) / step;
  const missing = track[i].pose[key] - read(line, at);
  const unit = track.map((point, n) => ({ ...point, pose: { ...point.pose, [key]: n === i ? 1 : 0 } }));
  const push = smooth(unit, key, count, step);
  const share = missing / read(push, at);
  return line.map((value, n) => value + push[n] * share);
}

/** Reads a curve between its points. */
function read(line: Float64Array, at: number) {
  const last = line.length - 1;
  const i = Math.max(0, Math.min(last - 1, Math.floor(at)));
  const t = Math.max(0, Math.min(1, at - i));
  const p1 = line[i];
  const p2 = line[Math.min(last, i + 1)];
  const p0 = line[Math.max(0, i - 1)];
  const p3 = line[Math.min(last, i + 2)];
  return (
    p1 +
    0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
  );
}

/**
 * The whole flight as one Anime.js timeline, a pixel of scroll for a millisecond
 * of time. The path is worked out here, once per layout; a frame only reads it.
 * Seeking is a pure function of the scroll position, so the camera is always in
 * step with the page, has no inertia of its own, and runs the same way back.
 */
export function cameraStory(track: Track, pose: Pose): Timeline {
  Object.assign(pose, track[0].pose);
  const story = createTimeline({ id: "DNA camera story", autoplay: false });
  const step = window.innerHeight / POINTS;
  // Runs on past the last shot, so the camera glides into it as into any other.
  const last = track[track.length - 1].at;
  if (last <= 0) return story.init();
  const length = last + (GLIDE / 2) * window.innerHeight;
  const count = Math.ceil(length / step) + 1;
  const move: Record<string, object> = {};
  for (const key of POSE_KEYS) {
    const line = curve(track, key, count, step);
    move[key] = {
      from: 0,
      to: length / step,
      modifier: (at: number) => read(line, at),
    };
  }
  story.add(pose, { ...move, duration: length, ease: "linear", composition: "none" }, 0);
  return story.init();
}

/** The name of the shot at a scroll position. */
export function shotAt(track: Track, at: number) {
  return track.findLast((key) => key.at <= at)?.shot ?? track[0].shot;
}

/**
 * Puts the camera where a pose says. It always looks straight at its target;
 * where that lands in the frame is a lens shift, as on a view camera, so moving
 * the subject aside for copy never distorts it.
 */
export function placeCamera(
  camera: THREE.PerspectiveCamera,
  pose: Pose,
  width: number,
  height: number,
  target: THREE.Vector3
) {
  const distance = Math.exp(pose.distance);
  const { sin, cos } = Math;
  const { azimuth, elevation } = pose;
  target.set(
    cos(azimuth) * pose.aim,
    pose.height * DNA_SIZE.length * 0.5,
    -sin(azimuth) * pose.aim
  );
  camera.position.set(
    target.x + distance * cos(elevation) * sin(azimuth),
    target.y + distance * sin(elevation),
    target.z + distance * cos(elevation) * cos(azimuth)
  );
  camera.fov = pose.lens;
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.rotateZ(-pose.tilt);
  camera.setViewOffset(width, height, -pose.x * width, pose.y * height, width, height);
  camera.updateMatrixWorld();
}
