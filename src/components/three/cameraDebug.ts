import type * as THREE from "three";
import type { Pose, Track } from "./cameraRig";

export interface CameraReport {
  shot: string;
  pose: Pose;
  camera: THREE.PerspectiveCamera;
  target: THREE.Vector3;
  scroll: number;
  track: Track;
}

export interface CameraDebug {
  /** Values that hold the camera still, whatever the scroll position. */
  frozen: Partial<Pose> | null;
  report(r: CameraReport): void;
  last: CameraReport | null;
}

declare global {
  interface Window {
    __camera?: CameraDebug;
  }
}

/** Only in development, and only with `?camera` in the address. */
export function cameraDebug(): CameraDebug | null {
  if (process.env.NODE_ENV === "production") return null;
  return window.__camera ?? null;
}
