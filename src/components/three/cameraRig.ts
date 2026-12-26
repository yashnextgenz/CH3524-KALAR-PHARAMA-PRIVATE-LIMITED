import * as THREE from "three";
import { createTimeline, type Timeline } from "animejs";
import { DNA_SHOTS, type CameraState, type Shot } from "./dnaChoreography";
import { DNA_SIZE } from "./dnaModel";

/** Screens of scrolling a move between two shots takes, when there is room. */
const TRAVEL = 2.6;
/** A shot shorter than this is flown through instead of held. */
const MIN_HOLD = 0.6;
/** Everything interpolated. Distance is kept as a logarithm: an even dolly. */
export type Pose = CameraState & { azimuth: number };
export const POSE_KEYS = [
  "distance", "height", "aim", "elevation", "azimuth", "x", "y", "tilt", "day", "night",
] as const satisfies readonly (keyof Pose)[];

interface Key {
  at: number;
  shot: string;
  pose: Pose;
  slope: Pose;
}

export type Track = Key[];

const toPose = (s: CameraState, azimuth: number): Pose => ({ ...s, distance: Math.log(s.distance), azimuth });

/**
 * Lines the shots up along the page. Each one becomes an arrival and, where its
 * block is tall enough, a departure, with its slow drift in between.
 */
export function buildTrack(scenes: HTMLElement[], size: "wide" | "compact"): Track {
  const vh = window.innerHeight;
  const end = Math.max(1, document.documentElement.scrollHeight - vh);
  const stops: { name: string; shot: Shot; at: number }[] = [];
  scenes.forEach((el) => {
    const name = el.dataset.dnaScene ?? "";
    const shot = DNA_SHOTS[name]?.[size];
    const rect = el.getBoundingClientRect();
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
      track.push({ at: when, shot: name, pose, slope: { ...pose } });
      return orbit * share;
    };
    push(at, 0);
    if (holds) azimuth += push(leave, 1);
  });
  smooth(track);
  return track;
}

/**
 * Speeds at the keys (Fritsch and Carlson). A move that goes on in the same
 * direction flows through a key; one that turns back comes to rest there. The
 * path can never overshoot a shot.
 */
function smooth(track: Track) {
  for (const k of POSE_KEYS)
    track.forEach((key, i) => {
      const before = track[i - 1];
      const after = track[i + 1];
      if (!before || !after) {
        key.slope[k] = 0;
        return;
      }
      const h0 = key.at - before.at;
      const h1 = after.at - key.at;
      const d0 = (key.pose[k] - before.pose[k]) / h0;
      const d1 = (after.pose[k] - key.pose[k]) / h1;
      const w0 = 2 * h1 + h0;
      const w1 = h1 + 2 * h0;
      key.slope[k] = d0 * d1 <= 0 ? 0 : (w0 + w1) / (w0 / d0 + w1 / d1);
    });
}

/**
 * The whole flight as one Anime.js timeline, a pixel of scroll for a millisecond
 * of time. Seeking it is a pure function of the scroll position, so it is always
 * in step with the page and runs the same way back.
 *
 * Each property eases into its next value with the speed it already has and the
 * speed it needs afterwards, so the camera never stops at a shot unless the path
 * turns there.
 */
export function cameraStory(track: Track, pose: Pose): Timeline {
  Object.assign(pose, track[0].pose);
  const story = createTimeline({ id: "DNA camera story", autoplay: false });
  track.forEach((a, i) => {
    const b = track[i + 1];
    if (!b) return;
    const h = b.at - a.at;
    const move: Record<string, object> = {};
    for (const k of POSE_KEYS) {
      const from = a.pose[k];
      const to = b.pose[k];
      const span = to - from;
      if (!span) continue;
      const out = (a.slope[k] * h) / span;
      const into = (b.slope[k] * h) / span;
      const ease = (t: number) => {
        const t3 = t * t * t;
        return (
          t3 * (10 + t * (6 * t - 15)) +
          out * (t + t3 * (-6 + t * (8 - 3 * t))) +
          into * t3 * (-4 + t * (7 - 3 * t))
        );
      };
      move[k] = { from, to, ease };
    }
    story.add(pose, { ...move, duration: h, composition: "none" }, a.at);
  });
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
  camera.up.set(0, 1, 0);
  camera.lookAt(target);
  camera.rotateZ(-pose.tilt);
  camera.setViewOffset(width, height, -pose.x * width, pose.y * height, width, height);
  camera.updateMatrixWorld();
}
