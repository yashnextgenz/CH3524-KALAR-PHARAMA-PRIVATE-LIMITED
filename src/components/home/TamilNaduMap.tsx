"use client";

import React, { useRef } from "react";
import { animate, createTimeline, onScroll, stagger, svg } from "animejs";
import { useMotion } from "@/lib/motion";
import { INDIA_STATE_PATHS, INDIA_VIEWBOX } from "@/data/indiaMapPaths";

/**
 * City positions are projected from their coordinates with the same Mercator
 * fit as the state outlines, so they sit where the cities really are.
 */
const project = (lat: number, lon: number) => {
  const phi = (lat * Math.PI) / 180;
  return {
    x: +(0.7 + 14.7 * (lon - 68.1)).toFixed(2),
    y: +(587.8 - 842.2 * Math.atanh(Math.sin(phi))).toFixed(2),
  };
};

export const TN_NODES = [
  { id: "salem", label: "Salem", role: "Corporate Office & Coordination Hub", ...project(11.664, 78.146), dx: 3.4, dy: 1.6, anchor: "start" },
  { id: "chennai", label: "Chennai", role: "Metropolitan Distribution Node", ...project(13.083, 80.27), dx: 3.4, dy: 1, anchor: "start" },
  { id: "coimbatore", label: "Coimbatore", role: "Western Regional Node", ...project(11.017, 76.956), dx: -8.5, dy: 1, anchor: "end" },
  { id: "trichy", label: "Tiruchirappalli", role: "Central Regional Node", ...project(10.79, 78.705), dx: -3, dy: 5, anchor: "start" },
  { id: "madurai", label: "Madurai", role: "Southern Regional Node", ...project(9.925, 78.12), dx: 0, dy: 5.4, anchor: "middle" },
] as const;

export type TnNode = (typeof TN_NODES)[number];

const HUB = TN_NODES[0];
const NEIGHBOURS = new Set(["Kerala", "Karnataka", "Andhra Pradesh", "Puducherry"]);
const REGIONAL = INDIA_STATE_PATHS.filter((s) => NEIGHBOURS.has(s.id));
const TAMIL_NADU = INDIA_STATE_PATHS.find((s) => s.id === "Tamil Nadu")!;

function route(node: TnNode) {
  const mx = (HUB.x + node.x) / 2;
  const my = (HUB.y + node.y) / 2;
  const bend = 0.16;
  return `M${HUB.x} ${HUB.y}Q${(mx + (node.y - HUB.y) * bend).toFixed(2)} ${(my - (node.x - HUB.x) * bend).toFixed(2)} ${node.x} ${node.y}`;
}

interface TamilNaduMapProps {
  selectedId?: string;
  onSelect?: (node: TnNode) => void;
  tone?: "light" | "dark";
  className?: string;
}

export function TamilNaduMap({
  selectedId,
  onSelect,
  tone = "light",
  className = "",
}: TamilNaduMapProps) {
  const dark = tone === "dark";
  const c = dark
    ? { land: "#20344F", edge: "#35496a", state: "#3158A5", label: "#F5F3ED" }
    : { land: "#D3DAE2", edge: "#E3E7EC", state: "#192B45", label: "#181A1C" };

  const ref = useRef<SVGSVGElement>(null);
  const root = ref as unknown as React.RefObject<HTMLElement | null>;

  // The region is outlined, filled, and then connected from the Salem hub out.
  useMotion(root, ({ root, $ }) => {
    const story = createTimeline({
      id: "Distribution map",
      autoplay: onScroll({ target: root, enter: "78% start", sync: "play none" }),
    });
    story.add(svg.createDrawable($<SVGPathElement>("[data-border]")), {
      id: "Border draws",
      draw: ["0 0", "0 1"],
      duration: 1700,
      ease: "inOut(3)",
    }, 0);
    story.add($("[data-state]"), {
      id: "Tamil Nadu fills",
      opacity: { from: 0, to: 1 },
      duration: 900,
      ease: "out(2)",
    }, 900);
    story.add($("[data-region]"), {
      id: "Neighbours appear",
      opacity: { from: 0, to: 1 },
      duration: 1200,
      ease: "out(2)",
    }, 700);
    story.add($("[data-hub]"), {
      id: "Salem hub",
      opacity: { from: 0, to: 1 },
      scale: { from: 0.3, to: 1 },
      duration: 600,
      ease: "out(4)",
    }, 1500);
    story.add(svg.createDrawable($<SVGPathElement>("[data-route]")), {
      id: "Routes draw",
      draw: ["0 0", "0 1"],
      duration: 1000,
      delay: stagger(160),
      ease: "inOut(3)",
    }, 1750);
    story.add($("[data-city]"), {
      id: "Cities connect",
      opacity: { from: 0, to: 1 },
      scale: { from: 0.3, to: 1 },
      duration: 550,
      delay: stagger(160),
      ease: "out(4)",
    }, 2450);
    story.init();
  });

  // The chosen connection is drawn again, outwards from Salem.
  useMotion(root, ({ $ }) => {
    const chosen = $<SVGPathElement>("[data-chosen]");
    if (!chosen.length) return;
    animate(svg.createDrawable(chosen), {
      id: "Chosen route",
      draw: ["0 0", "0 1"],
      duration: 750,
      ease: "out(4)",
    });
    animate($("[data-parcel]"), {
      id: "Supply travels",
      ...svg.createMotionPath(chosen[0]),
      opacity: [0, 1, 1, 0],
      duration: 1100,
      ease: "inOut(2)",
    });
  }, [selectedId]);

  return (
    <svg
      ref={ref}
      viewBox="102 380 102 94"
      className={className}
      role="img"
      aria-label="Map of Tamil Nadu showing Salem connected to Chennai, Coimbatore, Tiruchirappalli and Madurai"
    >
      {/* Neighbouring states fade out, so the region has no frame around it */}
      <defs>
        <radialGradient id="tn-fade" gradientUnits="userSpaceOnUse" cx={153} cy={424} r={62}>
          <stop offset="0.5" stopColor="#fff" />
          <stop offset="0.95" stopColor="#fff" stopOpacity={0} />
        </radialGradient>
        <mask id="tn-mask" maskUnits="userSpaceOnUse" x={80} y={350} width={150} height={150}>
          <rect x={80} y={350} width={150} height={150} fill="url(#tn-fade)" />
        </mask>
      </defs>
      <g data-region mask="url(#tn-mask)">
        {REGIONAL.map((s) => (
          <path key={s.id} d={s.d} fill={c.land} stroke={c.edge} strokeWidth={0.5} />
        ))}
      </g>
      <path data-state d={TAMIL_NADU.d} fill={c.state} />
      <path data-border d={TAMIL_NADU.d} fill="none" stroke={c.state} strokeWidth={0.4} />

      {TN_NODES.slice(1).map((node) => (
        <path
          key={node.id}
          data-route
          d={route(node)}
          fill="none"
          stroke="#F5F3ED"
          strokeOpacity={0.5}
          strokeWidth={0.35}
        />
      ))}
      {TN_NODES.slice(1).map(
        (node) =>
          node.id === selectedId && (
            <path
              key={`chosen-${node.id}`}
              data-chosen
              d={route(node)}
              fill="none"
              stroke="#F5F3ED"
              strokeWidth={0.8}
              strokeLinecap="round"
            />
          )
      )}
      <circle data-parcel r={0.9} fill="#A9C0EC" opacity={0} />

      {TN_NODES.map((node) => {
        const active = node.id === selectedId;
        const onLand = node.id === "salem" || node.id === "trichy" || node.id === "madurai";
        return (
          <g
            key={node.id}
            onClick={onSelect && (() => onSelect(node))}
            onPointerEnter={onSelect && (() => onSelect(node))}
            className={onSelect ? "cursor-pointer" : undefined}
          >
            <g data-hub={node.id === HUB.id || undefined} data-city={node.id !== HUB.id || undefined} className="from-centre">
            <circle cx={node.x} cy={node.y} r={5} fill="transparent" />
            <circle
              cx={node.x}
              cy={node.y}
              r={2.6}
              fill="none"
              stroke="#F5F3ED"
              strokeWidth={0.4}
              style={{
                opacity: active ? 1 : 0,
                transform: active ? "scale(1)" : "scale(0.4)",
                transformBox: "fill-box",
                transformOrigin: "center",
                transition: "opacity .3s ease, transform .4s cubic-bezier(.22,1,.36,1)",
              }}
            />
            <circle cx={node.x} cy={node.y} r={node.id === HUB.id ? 1.5 : 1.05} fill="#F5F3ED" />
            <text
              x={node.x + node.dx}
              y={node.y + node.dy}
              textAnchor={node.anchor}
              fill={onLand ? "#F5F3ED" : c.label}
              className={`font-sans text-[3.8px] select-none sm:text-[2.7px] ${
                active ? "font-semibold" : "font-medium"
              }`}
            >
              {node.label}
            </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}

/** Locator: all states and union territories, with Tamil Nadu picked out. */
export function IndiaLocator({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={INDIA_VIEWBOX}
      className={className}
      role="img"
      aria-label="Map of India with Tamil Nadu highlighted"
    >
      {INDIA_STATE_PATHS.map((s) => (
        <path
          key={s.id}
          d={s.d}
          fill={s.id === "Tamil Nadu" ? "#3158A5" : "#C3CCD7"}
          stroke="#E3E7EC"
          strokeWidth={1}
        />
      ))}
    </svg>
  );
}
