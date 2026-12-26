"use client";

import React, { useRef } from "react";
import { createTimeline, onScroll, svg } from "animejs";
import { useMotion } from "@/lib/motion";
import { useDiagram } from "./useDiagram";

export interface TransitLine {
  d: string;
  tone?: "main" | "second" | "branch";
  /** Seconds before it draws. */
  at?: number;
}

export interface TransitStop {
  x: number;
  y: number;
  label: string;
  /** Label position, relative to the stop. */
  dx?: number;
  dy?: number;
  anchor?: "start" | "middle" | "end";
  hub?: boolean;
  at?: number;
}

const STROKE = {
  main: { stroke: "#192B45", strokeWidth: 6 },
  second: { stroke: "#3158A5", strokeWidth: 6 },
  branch: { stroke: "#192B45", strokeWidth: 2.5 },
};

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;

/**
 * A supply channel drawn like a transit map: lines, stops and their names. Once
 * it is drawn, a consignment travels each of the `journeys` and it is at rest.
 */
export function TransitMap({
  viewBox,
  label,
  lines,
  stops,
  journeys = [],
  textSize,
  className = "",
}: {
  viewBox: string;
  label: string;
  lines: TransitLine[];
  stops: TransitStop[];
  journeys?: string[];
  /** Lettering in viewBox units, when the default is wrong for this scale. */
  textSize?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDiagram(ref);

  useMotion(ref, ({ root, $ }) => {
    const paths = $<SVGPathElement>("[data-journey]");
    if (!paths.length) return;
    const run = createTimeline({
      autoplay: onScroll({ target: root, enter: "72% start", sync: "play none" }),
    });
    $("[data-consignment]").forEach((dot, i) => {
      run.add(dot, {
        ...svg.createMotionPath(paths[i]),
        opacity: [0, 1, 1, 1, 0],
        duration: 2400,
        ease: "inOut(2)",
      }, 2300 + i * 260);
    });
    run.init();
  });

  return (
    <div ref={ref} className={className}>
      <svg viewBox={viewBox} role="img" aria-label={label} className="dg text-midnight">
        {lines.map((line) => (
          <path
            key={line.d}
            className="draw"
            style={delay(line.at ?? 0)}
            pathLength={1}
            d={line.d}
            fill="none"
            {...STROKE[line.tone ?? "main"]}
          />
        ))}
        {journeys.map((d, i) => (
          <g key={d}>
            <path data-journey d={d} fill="none" stroke="none" />
            <circle data-consignment data-index={i} r={5} fill="#F5F3ED" stroke="#3158A5" strokeWidth={3} opacity={0} />
          </g>
        ))}
        {stops.map(({ x, y, label: name, dx = 0, dy = 0, anchor = "start", hub, at = 0.5 }) => (
          <g key={name} className="pop" style={delay(at)}>
            <circle cx={x} cy={y} r={hub ? 13 : 8} fill="#F5F3ED" stroke="#192B45" strokeWidth={hub ? 6 : 4} />
            <text
              x={x + dx}
              y={y + dy}
              textAnchor={anchor}
              fontWeight={500}
              style={textSize ? { fontSize: textSize } : undefined}
            >
              {name}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
