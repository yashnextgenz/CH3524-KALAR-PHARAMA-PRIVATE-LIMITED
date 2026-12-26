"use client";

import React, { useId, useRef } from "react";
import { useDiagram } from "./useDiagram";

/**
 * One schematic per therapeutic segment. They show textbook structures, not
 * Kalar products, and are captioned as illustrations wherever they appear.
 */
const IVORY = "#F5F3ED";
const SKY = "#A9C0EC";
const COBALT = "#3E6BC4";
const NAVY = "#17294A";

const delay = (s: number) => ({ "--d": `${s}s` }) as React.CSSProperties;
const f = (n: number) => +n.toFixed(1);

/** Repeatable scatter, so the server and the browser draw the same picture. */
function scatter(count: number, seed: number) {
  let s = seed;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => [next(), next(), next()] as const);
}

/** Marks that appear together, so they are faded as one and not one by one. */
function together<T>(items: T[], moment: (item: T, i: number) => number) {
  const groups = new Map<number, [T, number][]>();
  items.forEach((item, i) => {
    const at = f(moment(item, i));
    groups.set(at, [...(groups.get(at) ?? []), [item, i]]);
  });
  return [...groups];
}

function Label({
  x, y, to, children, end = false, d = 0.9,
}: {
  x: number;
  y: number;
  /** Where the leader line points. */
  to: [number, number];
  children: string;
  end?: boolean;
  d?: number;
}) {
  const start = end ? x + 10 : x - 10;
  return (
    <g>
      <path
        className="draw"
        style={delay(d)}
        pathLength={1}
        d={`M${start} ${y - 6}L${to[0]} ${to[1]}`}
        stroke={IVORY}
        strokeOpacity={0.6}
        fill="none"
      />
      <circle className="pop" style={delay(d + 0.5)} cx={to[0]} cy={to[1]} r={3.5} fill={IVORY} />
      <text className="pop" style={delay(d + 0.2)} x={x} y={y} textAnchor={end ? "end" : "start"}>
        {children}
      </text>
    </g>
  );
}

const wavy = (x: number, y: number, len: number, amp: number, waves: number) =>
  `M${x} ${y}` +
  Array.from({ length: waves * 2 }, (_, i) => {
    const step = len / (waves * 2);
    return `q${f(step / 2)} ${i % 2 ? amp : -amp} ${f(step)} 0`;
  }).join("");

function Bacterium() {
  const ribosomes = scatter(34, 77)
    .map(([a, b]) => [150 + a * 300, 232 + b * 136] as const)
    .filter(([x, y]) => ((x - 300) / 105) ** 2 + ((y - 300) / 40) ** 2 > 1);
  return (
    <>
      <g transform="rotate(-28 300 300)">
        {[-34, 0, 34].map((dy, i) => (
          <path
            key={dy}
            className="draw"
            style={delay(0.5 + i * 0.12)}
            pathLength={1}
            d={wavy(104 + Math.abs(dy) * 0.32, 300 + dy, -150, 15, 3)}
            fill="none"
            stroke={SKY}
            strokeOpacity={0.75}
            strokeWidth={2.5}
          />
        ))}
        <rect className="pop" style={delay(0.1)} x={100} y={196} width={400} height={208} rx={104} fill={NAVY} />
        {/* Cell wall, drawn as its cross-linked mesh */}
        <rect className="pop" style={delay(0.35)} x={107} y={203} width={386} height={194} rx={97} fill="none" stroke={IVORY} strokeWidth={9} strokeDasharray="9 3.4" />
        <rect className="draw" pathLength={1} x={100} y={196} width={400} height={208} rx={104} fill="none" stroke={IVORY} strokeWidth={1.5} />
        {/* Membrane, drawn as its two layers of lipid heads */}
        <rect className="pop" style={delay(0.5)} x={120} y={216} width={360} height={168} rx={84} fill="none" stroke={SKY} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="0.1 6.4" />
        <rect className="pop" style={delay(0.6)} x={128} y={224} width={344} height={152} rx={76} fill="none" stroke={SKY} strokeWidth={4.5} strokeLinecap="round" strokeDasharray="0.1 6.4" />
        <path
          className="draw"
          style={delay(0.7)}
          pathLength={1}
          d="M212 302c6-34 48-40 62-14s36 24 46-4 52-24 58 6-28 44-50 26-42-6-52 12-46 16-44-10 34-30 56-14 44 10 58-6 38-6 34 12-26 18-42 12-34 14-58 14-72-8-68-34Z"
          fill="none"
          stroke={IVORY}
          strokeWidth={3}
        />
        {together(ribosomes, (_, i) => 0.8 + i * 0.015).map(([at, marks]) => (
          <g key={at} className="pop" style={delay(at)} fill={COBALT} stroke={SKY} strokeWidth={0.8}>
            {marks.map(([[x, y], i]) => (
              <circle key={i} cx={f(x)} cy={f(y)} r={4.2} />
            ))}
          </g>
        ))}
      </g>
      <Label x={420} y={78} to={[402, 152]}>Cell wall</Label>
      <Label x={24} y={196} to={[190, 262]} d={1}>Membrane</Label>
      <Label x={404} y={470} to={[330, 316]} d={1.1}>Nucleoid</Label>
      <Label x={180} y={566} to={[238, 372]} d={1.2} end>Ribosomes</Label>
    </>
  );
}

function RedCell({ x, y, r, turn, squash }: { x: number; y: number; r: number; turn: number; squash: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <ellipse rx={r} ry={f(r * squash)} fill={COBALT} />
      <ellipse rx={r} ry={f(r * squash)} fill="none" stroke={SKY} strokeWidth={1.5} />
      <ellipse rx={f(r * 0.52)} ry={f(r * squash * 0.5)} fill={NAVY} fillOpacity={0.55} />
      <path d={`M${f(-r * 0.72)} ${f(-r * squash * 0.42)}Q0 ${f(-r * squash * 1.02)} ${f(r * 0.72)} ${f(-r * squash * 0.42)}`} fill="none" stroke={IVORY} strokeOpacity={0.45} strokeWidth={2} />
    </g>
  );
}

function Vessel() {
  const cells = [
    [96, 250, 40, -20, 0.62], [116, 352, 38, 24, 0.5], [196, 298, 42, 8, 0.72],
    [262, 226, 36, 40, 0.55], [270, 372, 40, -30, 0.66], [338, 300, 42, 16, 0.6],
    [416, 236, 38, -14, 0.72], [424, 362, 38, 34, 0.52], [512, 300, 40, -36, 0.64],
  ];
  const fibrin = [
    "M150 190Q250 260 300 420", "M176 420Q290 330 440 190", "M150 290Q300 250 470 330",
    "M220 186Q330 300 356 424", "M250 422Q350 300 470 250", "M160 370Q320 380 480 210",
    "M190 230Q330 220 460 400", "M300 184Q300 300 420 424", "M176 330Q260 200 400 188",
  ];
  const platelets = [[176, 236], [232, 316], [312, 246], [330, 372], [386, 304], [288, 300], [402, 196]];
  return (
    <>
      <path className="pop" style={delay(0)} d="M20 168Q300 208 580 168V432Q300 392 20 432Z" fill={NAVY} />
      {cells.map(([x, y, r, turn, squash], i) => (
        <g key={i} className="pop" style={delay(0.2 + i * 0.05)}>
          <RedCell x={x} y={y} r={r} turn={turn} squash={squash} />
        </g>
      ))}
      {fibrin.map((d, i) => (
        <path key={d} className="draw" style={delay(0.5 + i * 0.07)} pathLength={1} d={d} fill="none" stroke={IVORY} strokeWidth={i % 3 ? 1.6 : 2.6} />
      ))}
      {platelets.map(([x, y], i) => (
        <path key={i} className="pop" style={delay(0.9 + i * 0.05)} transform={`translate(${x} ${y}) rotate(${i * 47})`} d="M0-9 4-4 11-3 6 2 9 9 1 6-6 10-5 2-11-2-4-4Z" fill={SKY} />
      ))}
      {[
        ["M20 168Q300 208 580 168", "M20 146Q300 186 580 146"],
        ["M20 432Q300 392 580 432", "M20 454Q300 414 580 454"],
      ].map(([inner, outer]) => (
        <g key={inner}>
          <path className="draw" pathLength={1} d={inner} fill="none" stroke={IVORY} strokeWidth={2} />
          <path className="draw" style={delay(0.15)} pathLength={1} d={outer} fill="none" stroke={IVORY} strokeWidth={2} />
        </g>
      ))}
      <Label x={40} y={92} to={[84, 164]}>Vessel wall</Label>
      <Label x={372} y={92} to={[402, 192]} d={1}>Platelet</Label>
      <Label x={196} y={520} to={[258, 386]} d={1.1} end>Red cell</Label>
      <Label x={404} y={520} to={[350, 398]} d={1.2}>Fibrin</Label>
    </>
  );
}

function BloodTube() {
  const inside = useId();
  const packed = scatter(150, 41).map(([a, b]) => [136 + a * 88, 372 + b * 128] as const);
  const proteins = scatter(11, 13);
  return (
    <>
      <clipPath id={inside}>
        <path d="M124 96V460a56 56 0 0 0 112 0V96Z" />
      </clipPath>
      <g clipPath={`url(#${inside})`}>
        <rect className="pop" style={delay(0.2)} x={120} y={128} width={120} height={212} fill={SKY} fillOpacity={0.34} />
        <rect className="pop" style={delay(0.45)} x={120} y={340} width={120} height={20} fill={IVORY} />
        <rect className="pop" style={delay(0.6)} x={120} y={360} width={120} height={170} fill={COBALT} />
        <g className="pop" style={delay(0.7)} fill={NAVY} fillOpacity={0.4}>
          {packed.map(([x, y], i) => (
            <ellipse key={i} cx={f(x)} cy={f(y)} rx={6} ry={3.4} transform={`rotate(${(i * 53) % 180} ${f(x)} ${f(y)})`} />
          ))}
        </g>
      </g>
      <path className="draw" pathLength={1} d="M124 84V460a56 56 0 0 0 112 0V84" fill="none" stroke={IVORY} strokeWidth={2} />
      <rect className="draw" pathLength={1} x={112} y={56} width={136} height={34} rx={7} fill="none" stroke={IVORY} strokeWidth={2} />
      <path className="pop" d="M138 112V452" stroke={IVORY} strokeOpacity={0.4} strokeWidth={5} strokeLinecap="round" />

      {/* The same plasma, much closer */}
      <path className="draw" style={delay(0.7)} pathLength={1} d="M214 226 330 142M214 242 344 330" stroke={IVORY} strokeOpacity={0.6} fill="none" />
      <circle className="draw" style={delay(0.6)} pathLength={1} cx={214} cy={234} r={9} fill="none" stroke={IVORY} strokeWidth={1.5} />
      <circle className="pop" style={delay(0.8)} cx={424} cy={226} r={126} fill={NAVY} />
      <circle className="draw" style={delay(0.7)} pathLength={1} cx={424} cy={226} r={126} fill="none" stroke={IVORY} strokeWidth={2} />
      {[[388, 176, -18], [466, 214, 28], [396, 280, 160]].map(([x, y, turn], i) => (
        <g key={i} className="pop" style={delay(1 + i * 0.12)} transform={`translate(${x} ${y}) rotate(${turn})`} fill="none" strokeLinecap="round">
          <path d="M-3 34V4L-25-22M3 34V4L25-22" stroke={IVORY} strokeWidth={5} />
          <path d="M-13 2-32-20M13 2 32-20" stroke={SKY} strokeWidth={5} />
        </g>
      ))}
      {proteins.map(([a, b, c], i) => {
        const angle = a * Math.PI * 2;
        const r = 34 + b * 74;
        return (
          <circle key={i} className="pop" style={delay(1.1 + i * 0.04)} cx={f(424 + Math.cos(angle) * r)} cy={f(226 + Math.sin(angle) * r)} r={f(5 + c * 5)} fill={COBALT} stroke={SKY} strokeWidth={1} />
        );
      })}
      <text className="pop" style={delay(1.2)} x={424} y={388} textAnchor="middle">Plasma proteins</text>
      <Label x={292} y={440} to={[214, 350]} d={1.1}>Buffy coat</Label>
      <Label x={292} y={500} to={[206, 450]} d={1.2}>Red cells</Label>
      <Label x={96} y={270} to={[156, 262]} d={1} end>Plasma</Label>
    </>
  );
}

function Capsule() {
  const shell = useId();
  const granules = scatter(120, 29).map(([a, b, c]) => {
    const y = 238 + b * 130;
    return [242 + a * 116, y, 4 + c * 5, toneOf(c)] as const;
  });
  return (
    <>
      <defs>
        <linearGradient id={shell} x1="0" x2="1">
          <stop offset="0" stopColor={SKY} stopOpacity={0.5} />
          <stop offset="0.28" stopColor={IVORY} stopOpacity={0.55} />
          <stop offset="0.6" stopColor={COBALT} stopOpacity={0.45} />
          <stop offset="1" stopColor={SKY} stopOpacity={0.3} />
        </linearGradient>
      </defs>
      <path className="draw" style={delay(0.4)} pathLength={1} d="M300 20V580" stroke={IVORY} strokeOpacity={0.35} />
      <g className="slide" style={{ "--from": "92px" } as React.CSSProperties}>
        <path className="pop" d="M222 196V122a78 78 0 0 1 156 0V196a78 15 0 0 1-156 0Z" fill={`url(#${shell})`} />
        <path className="draw" pathLength={1} d="M222 196V122a78 78 0 0 1 156 0V196" fill="none" stroke={IVORY} strokeWidth={2} />
        <ellipse className="draw" pathLength={1} cx={300} cy={196} rx={78} ry={15} fill={NAVY} stroke={IVORY} strokeWidth={2} />
      </g>
      {together(granules, ([, y]) => 0.5 + (y - 238) / 260).map(([at, marks]) => (
        <g key={at} className="pop" style={delay(at)}>
          {marks.map(([[x, y, r, c], i]) => (
            <circle key={i} cx={f(x)} cy={f(y)} r={f(r)} fill={c} />
          ))}
        </g>
      ))}
      <g className="slide" style={{ "--from": "-92px" } as React.CSSProperties}>
        <path className="pop" d="M230 404V500a70 70 0 0 0 140 0V404a70 13 0 0 1-140 0Z" fill={`url(#${shell})`} />
        <path className="draw" pathLength={1} d="M230 404V500a70 70 0 0 0 140 0V404" fill="none" stroke={IVORY} strokeWidth={2} />
        <ellipse className="draw" pathLength={1} cx={300} cy={404} rx={70} ry={13} fill={NAVY} stroke={IVORY} strokeWidth={2} />
      </g>
      <Label x={430} y={118} to={[372, 130]} d={1}>Capsule cap</Label>
      <Label x={176} y={310} to={[250, 304]} d={1.1} end>Granulated fill</Label>
      <Label x={430} y={500} to={[364, 494]} d={1.2}>Capsule body</Label>
    </>
  );
}

function toneOf(c: number) {
  return c < 0.34 ? IVORY : c < 0.67 ? SKY : COBALT;
}

const DIAGRAMS: Record<string, { draw: () => React.JSX.Element; label: string }> = {
  "anti-infectives": {
    draw: Bacterium,
    label: "Bacterial cell in section: cell wall, membrane, nucleoid and ribosomes",
  },
  anticoagulants: {
    draw: Vessel,
    label: "Blood vessel in section: red cells and platelets held in a fibrin mesh",
  },
  "plasma-anti-plasma": {
    draw: BloodTube,
    label: "Separated blood in a tube: plasma above the buffy coat and red cells, with plasma proteins enlarged",
  },
  "third-party-formulations": {
    draw: Capsule,
    label: "Hard capsule taken apart: cap, granulated fill and body",
  },
};

export function SegmentDiagram({
  id,
  on,
  className = "",
}: {
  id: string;
  /** Leave unset to draw when scrolled into view. */
  on?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDiagram(ref, on);
  const { draw: Draw, label } = DIAGRAMS[id];
  return (
    <div ref={ref} className={className}>
    <svg
      viewBox="0 0 600 600"
      role="img"
      aria-label={label}
      className="dg text-ivory"
    >
      <Draw />
    </svg>
    </div>
  );
}
