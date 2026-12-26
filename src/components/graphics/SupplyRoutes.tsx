"use client";

import React, { useRef } from "react";
import { useDiagram } from "./useDiagram";

/**
 * The two fulfilment routes the company runs, drawn as two strands that meet
 * at the stockist: one direct, one through the carrying and forwarding agent.
 */
const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

const ENDS = ["Hospitals", "Clinics", "Pharmacies"];
const LABEL =
  "KALAR PHARMA supplies stockists directly and through a CFA. Stockists supply hospitals, clinics and pharmacies.";

/** Rungs between the two strands, like base pairs. */
const rungs = Array.from({ length: 15 }, (_, i) => {
  const t = (i + 1) / 16;
  const swing = Math.sin(t * Math.PI) * 96;
  // Rounded, so the server and the browser print the same path.
  return { at: 190 + Math.round(t * 470), swing: Math.round(swing) };
});

function Node({ x, y, r = 9, d }: { x: number; y: number; r?: number; d: number }) {
  return <circle className="pop" style={delay(d)} cx={x} cy={y} r={r} fill="#192B45" />;
}

export function SupplyRoutes({
  className = "",
  on,
  upright = false,
}: {
  className?: string;
  on?: boolean;
  /** Always the standing version, for a stage that is taller than it is wide. */
  upright?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDiagram(ref, on);
  return (
    <div ref={ref} data-clear className={className} role="img" aria-label={LABEL}>
      {/* Wide */}
      <svg viewBox="0 0 1200 400" className={`dg text-midnight ${upright ? "hidden!" : "hidden sm:block"}`} aria-hidden="true">
        {rungs.map(({ at, swing }, i) => (
          <path key={at} className="draw" style={delay(0.5 + i * 0.04)} pathLength={1} d={`M${at} ${200 - swing}V${200 + swing}`} stroke="#8FA3C4" strokeWidth={1.5} />
        ))}
        <path className="draw" pathLength={1} d="M190 200C310 72 540 72 660 200" fill="none" stroke="#3158A5" strokeWidth={9} />
        <path className="draw" style={delay(0.15)} pathLength={1} d="M190 200C310 328 540 328 660 200" fill="none" stroke="#192B45" strokeWidth={9} />
        {[70, 200, 330].map((y, i) => (
          <path key={y} className="draw" style={delay(1 + i * 0.12)} pathLength={1} d={`M660 200C790 200 800 ${y} 930 ${y}`} fill="none" stroke="#192B45" strokeWidth={2} />
        ))}
        <Node x={190} y={200} r={13} d={0} />
        <Node x={425} y={104} d={0.6} />
        <Node x={660} y={200} r={13} d={1} />
        {[70, 200, 330].map((y) => <Node key={y} x={930} y={y} r={7} d={1.6} />)}
        <g fontWeight={500} style={{ fontSize: 24 }}>
          <text className="pop" style={{ ...delay(0.1), fontSize: 24 }} x={160} y={208} textAnchor="end">KALAR</text>
          <text className="pop" style={{ ...delay(0.7), fontSize: 24 }} x={425} y={72} textAnchor="middle">CFA</text>
          <text className="pop" style={{ ...delay(0.8), fontSize: 24 }} x={425} y={346} textAnchor="middle">Direct</text>
          <text className="pop" style={{ ...delay(1.1), fontSize: 24 }} x={654} y={138}>Stockist</text>
          {[70, 200, 330].map((y, i) => (
            <text key={y} className="pop" style={{ ...delay(1.7), fontSize: 24 }} x={956} y={y + 8}>{ENDS[i]}</text>
          ))}
        </g>
      </svg>

      {/* Narrow: the same diagram, stood on end */}
      <svg viewBox="0 0 360 620" className={`dg text-midnight ${upright ? "h-full!" : "sm:hidden"}`} aria-hidden="true">
        {rungs.filter((_, i) => i % 2 === 0).map(({ at, swing }, i) => {
          const y = Math.round(56 + (at - 190) * 0.66);
          const reach = Math.round(swing * 0.8);
          return <path key={at} className="draw" style={delay(0.5 + i * 0.05)} pathLength={1} d={`M${180 - reach} ${y}H${180 + reach}`} stroke="#8FA3C4" strokeWidth={1.5} />;
        })}
        <path className="draw" pathLength={1} d="M180 56C78 136 78 286 180 366" fill="none" stroke="#3158A5" strokeWidth={8} />
        <path className="draw" style={delay(0.15)} pathLength={1} d="M180 56C282 136 282 286 180 366" fill="none" stroke="#192B45" strokeWidth={8} />
        {[62, 180, 298].map((x, i) => (
          <path key={x} className="draw" style={delay(1 + i * 0.12)} pathLength={1} d={`M180 366C180 460 ${x} 450 ${x} 548`} fill="none" stroke="#192B45" strokeWidth={2} />
        ))}
        <Node x={180} y={56} r={11} d={0} />
        <Node x={103} y={211} d={0.6} />
        <Node x={180} y={366} r={11} d={1} />
        {[62, 180, 298].map((x) => <Node key={x} x={x} y={548} r={6} d={1.6} />)}
        {([
          ["KALAR", 180, 28, "middle"], ["CFA", 84, 218, "end"], ["Direct", 276, 218, "start"],
          ["Stockist", 206, 374, "start"], ["Hospitals", 62, 586, "middle"],
          ["Clinics", 180, 586, "middle"], ["Pharmacies", 298, 586, "middle"],
        ] as const).map(([label, x, y, anchor], i) => (
          <text key={label} className="pop" style={{ ...delay(0.2 + i * 0.2), fontSize: 18, fontWeight: 500 }} x={x} y={y} textAnchor={anchor}>{label}</text>
        ))}
      </svg>
    </div>
  );
}
