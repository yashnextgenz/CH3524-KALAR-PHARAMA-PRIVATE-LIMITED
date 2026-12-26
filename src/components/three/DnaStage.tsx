"use client";

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  REDUCED_MOTION,
  useMediaQuery,
  useWebGLSupport,
} from "@/lib/useMediaQuery";

const DnaHelixScene = dynamic(
  () => import("@/components/three/DnaHelixScene"),
  { ssr: false }
);

const CameraPanel =
  process.env.NODE_ENV === "production"
    ? null
    : dynamic(() => import("@/components/three/CameraPanel"), { ssr: false });

/** Lost WebGL contexts (sleep, driver reset) to recover from before giving up. */
const MAX_LOSSES = 3;

/**
 * The homepage's canvas, always behind the content. The layers are:
 *   grounds and background photographs (no z-index)
 *   the molecule (z 10, never takes a click)
 *   content (`.above`, z 20): type, pictures, controls
 *   footer (z 40), header (z 50)
 * Only the homepage renders this, so no other route loads Three.js or the model.
 */
export function DnaStage({ children }: { children: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const webgl = useWebGLSupport();
  const still = useMediaQuery(REDUCED_MOTION);
  const compact = useMediaQuery("(max-width: 1023px)");
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [losses, setLosses] = useState(0);
  const [resting, setResting] = useState(false);

  const onLost = useCallback(() => {
    setLosses((n) => n + 1);
    setResting(true);
  }, []);

  useEffect(() => {
    if (!resting) return;
    const id = setTimeout(() => setResting(false), 1000);
    return () => clearTimeout(id);
  }, [resting]);

  const unavailable = webgl === false || failed || losses > MAX_LOSSES;

  // The headline and photograph come first; 3D starts once the page is idle.
  useEffect(() => {
    if (!("requestIdleCallback" in window)) {
      const id = setTimeout(() => setReady(true), 300);
      return () => clearTimeout(id);
    }
    const id = window.requestIdleCallback(() => setReady(true), {
      timeout: 1500,
    });
    return () => window.cancelIdleCallback(id);
  }, []);

  // Next keeps a visited page mounted but hidden. Leaving must take the scene
  // down with it, so nothing is drawn, or held in memory, behind other pages.
  useLayoutEffect(() => () => setReady(false), []);

  return (
    <div
      ref={stageRef}
      data-dna-fallback={unavailable || undefined}
      className="group/dna relative flex-1"
    >
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-10 h-lvh overflow-hidden"
        aria-hidden="true"
      >
        {ready && webgl && !unavailable && !resting && (
          <DnaHelixScene
            key={compact ? "compact" : "wide"}
            containerRef={stageRef}
            compact={compact}
            still={still}
            onError={() => setFailed(true)}
            onLost={onLost}
          />
        )}
      </div>
      {CameraPanel && <CameraPanel />}
      {children}
      {/* The molecule sinks into the footer instead of being cut off by it */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-40 h-[12vh] bg-[linear-gradient(0deg,var(--color-night),transparent)] lg:h-[30vh]"
        aria-hidden="true"
      />
    </div>
  );
}
