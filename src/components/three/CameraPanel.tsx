"use client";

import React, { useEffect, useState } from "react";
import { DNA_SHOTS, type CameraState } from "./dnaChoreography";
import { DNA_SIZE } from "./dnaModel";
import type { CameraReport } from "./cameraDebug";

const FIELDS: Record<keyof CameraState, [number, number]> = {
  distance: [3, 32], height: [-1, 1], aim: [-1.5, 1.5], elevation: [-1.2, 1.2],
  x: [-0.6, 0.6], y: [-0.6, 0.6], tilt: [-1.6, 1.6], day: [0, 1], night: [0, 1],
};
const f = (n: number) => n.toFixed(2);

/**
 * Development only: open any page with `?camera`. Shows what the camera is
 * doing, and edits the current shot live. Copy the result into the storyboard.
 */
export default function CameraPanel() {
  const [on] = useState(() => new URLSearchParams(window.location.search).has("camera"));
  const [r, setReport] = useState<CameraReport | null>(null);
  const [, redraw] = useState(0);

  useEffect(() => {
    if (!on) return;
    window.__camera = {
      frozen: null,
      last: null,
      report(next) {
        this.last = next;
      },
    };
    const id = setInterval(() => {
      setReport(window.__camera?.last ?? null);
      redraw((n) => n + 1);
    }, 120);
    window.dispatchEvent(new Event("scroll"));
    return () => {
      clearInterval(id);
      delete window.__camera;
    };
  }, [on]);

  if (!on || !r) return null;
  const size = window.innerWidth < 1024 ? "compact" : "wide";
  const shot = DNA_SHOTS[r.shot][size];
  const rows: [string, string][] = [
    ["shot", r.shot],
    ["scroll", `${f(r.scroll)} screens`],
    ["position", r.camera.position.toArray().map(f).join(", ")],
    ["target", r.target.toArray().map(f).join(", ")],
    ["distance", f(Math.exp(r.pose.distance))],
    ["azimuth", f(r.pose.azimuth)],
    ["fov", f(r.camera.fov)],
    ["bounds", `${f(DNA_SIZE.radius * 2)} × ${f(DNA_SIZE.length)} × ${f(DNA_SIZE.radius * 2)}`],
  ];
  return (
    <div data-camera-panel className="fixed bottom-4 left-4 z-[200] w-72 rounded-xl bg-black/85 p-4 font-mono text-xs text-white">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3"><span>{k}</span><span>{v}</span></div>
      ))}
      <hr className="my-2 opacity-30" />
      {(Object.keys(FIELDS) as (keyof CameraState)[]).map((k) => (
        <label key={k} className="flex items-center gap-2">
          <span className="w-16">{k}</span>
          <input
            type="range" min={FIELDS[k][0]} max={FIELDS[k][1]} step={0.01} value={shot[k]} className="flex-1"
            onChange={(e) => {
              shot[k] = Number(e.target.value);
              // Any change of layout rebuilds the path.
              const mark = document.createElement("i");
              document.querySelector("[data-dna-scene]")?.append(mark);
              mark.remove();
            }}
          />
          <span className="w-10 text-right">{f(shot[k])}</span>
        </label>
      ))}
      <button type="button" className="mt-2 underline" onClick={() => navigator.clipboard.writeText(JSON.stringify(shot))}>
        copy shot
      </button>
    </div>
  );
}
