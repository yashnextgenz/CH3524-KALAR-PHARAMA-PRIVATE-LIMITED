"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { animate, onScroll, stagger } from "animejs";
import { COMPANY, CORE_VALUES } from "@/data/company";
import { useDiagram } from "@/components/graphics/useDiagram";
import { Lines } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";
import { useReadingIndex } from "./useReadingIndex";

/*
 * About is about identity. Its one motif is the hexagon of the company emblem,
 * drawn as chemists draw a ring: a lattice in the opening, then a single ring
 * that the six values close, one bond each.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;
const round = (n: number) => +n.toFixed(1);

const corner = (cx: number, cy: number, r: number, k: number) => {
  const a = (Math.PI / 3) * k - Math.PI / 2;
  return [round(cx + r * Math.cos(a)), round(cy + r * Math.sin(a))] as const;
};

/** A fragment of a hexagonal lattice, each bond once, spreading from one ring. */
const LATTICE = (() => {
  const r = 64;
  const cells = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [3, 0], [2, 1], [1, 2]];
  const bonds = new Map<string, { d: string; reach: number }>();
  const atoms = new Map<string, { x: number; y: number; reach: number }>();
  cells.forEach(([q, s]) => {
    const cx = 80 + r * Math.sqrt(3) * (q + s / 2);
    const cy = 74 + r * 1.5 * s;
    for (let k = 0; k < 6; k++) {
      const a = corner(cx, cy, r, k);
      const b = corner(cx, cy, r, k + 1);
      // Shared bonds come out a rounding error apart, so they are matched coarsely.
      const id = [a, b].map(([x, y]) => `${Math.round(x / 4)},${Math.round(y / 4)}`).sort().join("|");
      const reach = Math.hypot((a[0] + b[0]) / 2 - 80, (a[1] + b[1]) / 2 - 74) / 420;
      if (!bonds.has(id)) bonds.set(id, { d: `M${a[0]} ${a[1]}L${b[0]} ${b[1]}`, reach });
      const at = `${Math.round(a[0] / 4)},${Math.round(a[1] / 4)}`;
      if (!atoms.has(at)) atoms.set(at, { x: a[0], y: a[1], reach });
    }
  });
  return { bonds: [...bonds.values()], atoms: [...atoms.values()].filter((_, i) => i % 5 === 2) };
})();

export function AboutOpening() {
  return (
    <header className="relative overflow-hidden pt-32 lg:pt-44">
      <svg
        viewBox="0 0 520 350"
        className="pointer-events-none absolute top-24 -right-24 w-[24rem] text-cobalt opacity-40 max-lg:hidden lg:top-20 lg:right-0 lg:w-[34vw] lg:max-w-[40rem]"
        aria-hidden="true"
      >
        {LATTICE.bonds.map(({ d, reach }) => (
          <path key={d} className="enter-draw" style={css(0.3 + reach * 1.6)} pathLength={1} d={d} stroke="currentColor" strokeWidth={1.25} fill="none" />
        ))}
        {LATTICE.atoms.map(({ x, y, reach }) => (
          <circle key={`${x} ${y}`} className="enter-mark" style={css(0.9 + reach * 1.6)} cx={x} cy={y} r={4} fill="currentColor" />
        ))}
      </svg>
      <div className="wrap above">
        <h1 className="t-display t-serif max-w-[11em] text-midnight">
          <span className="line-mask">
            <span className="enter-line" style={css(0, 0)}>
              Built on the belief that quality medicines should be accessible to
              everyone.
            </span>
          </span>
        </h1>
        <div className="mt-12 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:items-end lg:gap-0">
          <p className="enter-fade t-lead max-w-[26rem] text-ink/85 lg:col-span-4" style={css(0, 0)}>
            {COMPANY.description}
          </p>
          <div className="enter-wipe photo aspect-[5/4] sm:aspect-[16/9] lg:col-span-7 lg:col-start-6" style={css(0.35)}>
            <Image
              src="/images/intro-vials.jpg"
              alt="Laboratory vials held in clamps"
              fill
              preload
              sizes="(max-width: 1024px) 92vw, 54vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </header>
  );
}

/** Mission and vision, with one bond drawn from the first to the second. */
export function Purpose() {
  const ref = useRef<HTMLDivElement>(null);
  useDiagram(ref);
  const statement = "t-title t-serif text-midnight lg:text-[min(3.9vw,4.75rem)]";
  return (
    <section className="wrap above grid gap-14 pt-24 lg:grid-cols-12 lg:gap-0 lg:pt-[26vh]">
      <div className="lg:col-span-5">
        <Lines className={statement} lines={[COMPANY.missionShort]} />
        <p className="t-body mt-6 max-w-[28rem] text-ink/80">
          <span className="text-cobalt">Our mission.</span> {COMPANY.mission}
        </p>
      </div>
      <div ref={ref} className="hidden lg:col-span-2 lg:block lg:self-center" aria-hidden="true">
        <svg viewBox="0 0 200 420" className="dg text-cobalt">
          <path className="draw" pathLength={1} d="M20 20V150L180 270V400" fill="none" stroke="currentColor" strokeWidth={1.5} />
          <circle className="pop" style={css(0.1)} cx={20} cy={20} r={5} fill="currentColor" />
          <circle className="pop" style={css(1.1)} cx={180} cy={400} r={5} fill="currentColor" />
        </svg>
      </div>
      <div className="lg:col-span-5 lg:pt-[42vh]">
        <Lines className={statement} lines={[COMPANY.visionShort]} />
        <p className="t-body mt-6 max-w-[28rem] text-ink/80">
          <span className="text-cobalt">Our vision.</span> {COMPANY.vision}
        </p>
      </div>
    </section>
  );
}

/** A six-membered ring with the first `closed` bonds drawn in. */
function Ring({ closed, small = false, className = "" }: { closed: number; small?: boolean; className?: string }) {
  // Drawn at 56 px beside each value, the same strokes would all but vanish.
  const pen = small ? 3.4 : 1;
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden="true">
      {CORE_VALUES.map(({ code }, k) => {
        const [x1, y1] = corner(200, 200, 168, k);
        const [x2, y2] = corner(200, 200, 168, k + 1);
        const on = k < closed;
        return (
          <g key={code}>
            <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="#192B45" strokeOpacity={small ? 0.28 : 0.16} strokeWidth={2 * pen} />
            <path
              d={`M${x1} ${y1}L${x2} ${y2}`}
              pathLength={1}
              stroke="#3158A5"
              strokeWidth={5 * pen}
              strokeDasharray="1"
              strokeDashoffset={on ? 0 : 1.002}
              className="transition-[stroke-dashoffset] duration-900 ease-(--ease)"
            />
          </g>
        );
      })}
      {CORE_VALUES.map(({ code }, k) => {
        const [x, y] = corner(200, 200, 168, k);
        return (
          <circle
            key={code}
            cx={x}
            cy={y}
            r={(k === closed - 1 ? 13 : 8) * (small ? 1.9 : 1)}
            fill={k < closed ? "#192B45" : "#F5F3ED"}
            stroke="#192B45"
            strokeWidth={2 * pen}
            className="transition-all duration-500"
          />
        );
      })}
    </svg>
  );
}

export function Values() {
  const ref = useRef<HTMLDListElement>(null);
  const active = useReadingIndex(ref);
  return (
    <section className="wrap above pt-28 pb-20 lg:pt-[24vh] lg:pb-0">
      <Lines className="t-display max-w-[9em] text-midnight" lines={["Principles that guide every decision."]} />
      <div className="mt-14 lg:mt-10 lg:grid lg:grid-cols-12">
        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true">
          <div className="sticky top-0 flex h-svh items-center">
            <div className="relative w-[min(27vw,58svh)]">
              <Ring closed={active + 1} className="w-full overflow-visible" />
              <span className="t-serif absolute inset-0 grid place-items-center text-[min(7vw,7rem)] text-midnight">
                {active + 1}
              </span>
            </div>
          </div>
        </div>
        <dl ref={ref} className="space-y-12 lg:col-span-6 lg:col-start-7 lg:space-y-0 lg:pt-[18svh] lg:pb-[29svh]">
          {CORE_VALUES.map((value, i) => (
            <div key={value.code} data-step className="flex gap-6 lg:min-h-[42svh] lg:items-center">
              <Ring small closed={i + 1} className="mt-1 h-14 w-14 shrink-0 overflow-visible lg:hidden" />
              <div className={`transition-opacity duration-500 ${i === active ? "" : "lg:opacity-55"}`}>
                <dt className="t-serif text-4xl text-midnight lg:text-[min(5.4vw,6rem)] lg:leading-none">{value.title}</dt>
                <dd className="t-body mt-3 max-w-[28rem] text-ink/80 lg:mt-5">{value.description}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function Growth() {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, ({ root, $ }) => {
    animate($("[data-rule]"), {
      scaleX: { from: 0, to: 1 },
      duration: 1300,
      delay: stagger(160),
      ease: "inOut(3)",
      autoplay: onScroll({ target: root, enter: "66% start", sync: "play none" }),
    });
  });
  return (
    <section ref={ref} className="ground-mist">
      <div className="wrap above grid gap-12 py-24 lg:grid-cols-12 lg:gap-0 lg:py-36">
        <div className="lg:col-span-5">
          <Lines className="t-title text-midnight lg:text-[3.5rem]" lines={["Measured growth beyond our initial market."]} />
          <p className="t-lead mt-6 max-w-[28rem] text-ink/85">
            Anchored in Tamil Nadu, India, we are establishing disciplined
            operations for future therapeutic and regional expansion.
          </p>
        </div>
        <div className="space-y-12 lg:col-span-6 lg:col-start-7">
          {COMPANY.futureExpansion.map((item) => (
            <div key={item.title}>
              <span data-rule className="block h-px origin-left bg-midnight/40" aria-hidden="true" />
              <h3 className="t-title t-serif mt-5 text-midnight">{item.title}</h3>
              <p className="t-body mt-3 max-w-[32rem] text-ink/80">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
