"use client";

import { useCallback, useSyncExternalStore } from "react";

export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

/** Reactive media query that is hydration-safe (always `false` on the server). */
export function useMediaQuery(query: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

const noopSubscribe = () => () => {};
let webglSupport: boolean | undefined;

function detectWebGL() {
  if (webglSupport === undefined) {
    try {
      webglSupport = Boolean(
        document.createElement("canvas").getContext("webgl2")
      );
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}

/** `null` while unknown (server / hydration), then whether WebGL 2 is available. */
export function useWebGLSupport(): boolean | null {
  return useSyncExternalStore<boolean | null>(
    noopSubscribe,
    detectWebGL,
    () => null
  );
}
