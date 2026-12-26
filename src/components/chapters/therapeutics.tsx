"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { animate, onScroll, stagger } from "animejs";
import { THERAPEUTIC_CATEGORIES } from "@/data/company";
import { SegmentDiagram } from "@/components/graphics/SegmentDiagram";
import { useMotion } from "@/lib/motion";

/*
 * Therapeutics is about classification. It opens as a key, one trunk dividing
 * into four segments, and each segment then has a plate of its own.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;
const pen = { className: "enter-draw", pathLength: 1, fill: "none", stroke: "#A9C0EC", strokeWidth: 2 } as const;

/** Small textbook signs: a rod bacterium, a red cell, an antibody, a capsule. */
const SIGNS: Record<string, React.ReactNode> = {
  "anti-infectives": (
    <g transform="rotate(-28 50 50)">
      <rect {...pen} x={24} y={34} width={56} height={32} rx={16} />
      <path {...pen} d="M24 50q-5-7-10 0t-10 0t-10 0" />
      <path {...pen} d="M38 50c4-8 10 6 14-2s10 6 14 0" />
    </g>
  ),
  anticoagulants: (
    <>
      <ellipse {...pen} cx={50} cy={50} rx={38} ry={27} transform="rotate(-18 50 50)" />
      <ellipse {...pen} cx={50} cy={50} rx={19} ry={11} transform="rotate(-18 50 50)" />
    </>
  ),
  "plasma-anti-plasma": (
    <>
      <path {...pen} d="M47 90V52L22 24M53 90V52L78 24" />
      <path {...pen} d="M37 54 13 28M63 54 87 28" />
    </>
  ),
  "third-party-formulations": (
    <g transform="rotate(35 50 50)">
      <path {...pen} d="M34 46V28a16 16 0 0 1 32 0V46Z" />
      <path {...pen} d="M36 56V74a14 14 0 0 0 28 0V56Z" />
    </g>
  ),
};

export function TherapeuticsOpening() {
  return (
    <header className="wrap above flex flex-col pt-36 pb-16 text-center lg:min-h-svh lg:pt-36 lg:pb-14">
      <h1 className="t-display mx-auto max-w-[12em]">
        <span className="line-mask !pr-0">
          <span className="enter-line" style={css(0, 0)}>
            Focused on essential therapeutic segments.
          </span>
        </span>
      </h1>
      <p className="enter-fade t-lead mx-auto mt-6 max-w-[36rem] text-ivory/85" style={css(0, 0)}>
        Focused on anti-infectives, anticoagulants, plasma and anti-plasma
        ranges, and third-party formulations.
      </p>

      <nav aria-label="Therapeutic segments" className="mt-12 lg:mt-auto lg:pt-10">
        {/* The trunk, and the bar it divides on */}
        <span className="enter-rule mx-auto hidden h-14 w-px origin-top bg-sky/70 lg:block" style={{ ...css(0.5), "--sx": 1, "--sy": 0 } as React.CSSProperties} aria-hidden="true" />
        <span className="enter-rule mx-[12.5%] hidden h-px bg-sky/70 lg:block" style={css(1)} aria-hidden="true" />
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-0">
          {THERAPEUTIC_CATEGORIES.map((cat, i) => (
            <li key={cat.id}>
              <span className="enter-rule mx-auto hidden h-10 w-px origin-top bg-sky/70 lg:block" style={{ ...css(1.5), "--sx": 1, "--sy": 0 } as React.CSSProperties} aria-hidden="true" />
              <a href={`#${cat.id}`} className="group block px-2 lg:pt-4">
                <svg viewBox="-10 0 120 100" className="mx-auto h-24 w-28 transition-transform duration-500 ease-(--ease) group-hover:-translate-y-1.5 lg:h-32 lg:w-36" style={css(0.9 + i * 0.15)} aria-hidden="true">
                  {SIGNS[cat.id]}
                </svg>
                <span className="t-lead mt-3 block transition-colors duration-300 group-hover:text-sky">{cat.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function Plate({ index }: { index: number }) {
  const cat = THERAPEUTIC_CATEGORIES[index];
  const ref = useRef<HTMLElement>(null);
  const flip = index % 2 === 1;

  useMotion(ref, ({ $, wide }) => {
    const [copy] = $("[data-copy]");
    animate(copy.children, {
      opacity: { from: 0, to: 1 },
      y: { from: 22, to: 0 },
      duration: 900,
      delay: stagger(90),
      ease: "out(4)",
      autoplay: onScroll({ target: copy, enter: "80% start", sync: "play none" }),
    });
    if (!wide) return;
    // The plate is a little nearer than the words, so it travels a little more.
    animate($("[data-plate]"), {
      y: { from: 50, to: -50 },
      ease: "linear",
      autoplay: onScroll({ target: $("[data-plate]")[0].parentElement!, enter: "end start", leave: "start end", sync: true }),
    });
  });

  return (
    <article ref={ref} id={cat.id} className="scroll-mt-20 border-t border-ivory/15">
      <div className="wrap above grid items-center gap-10 py-16 lg:min-h-svh lg:grid-cols-12 lg:gap-0 lg:py-24">
        <figure className={`lg:col-span-7 lg:row-start-1 ${flip ? "lg:col-start-6" : ""}`}>
          <div data-plate>
            <SegmentDiagram id={cat.id} className="mx-auto w-full max-w-[min(100%,78svh)]" />
          </div>
          <figcaption className="mt-3 text-center text-sm text-ivory/70">
            Schematic, for illustration only
          </figcaption>
        </figure>
        <div data-copy className={`lg:col-span-4 lg:row-start-1 ${flip ? "lg:col-start-1" : "lg:col-start-9"}`}>
          {/* Which of the four this is */}
          <div className="flex items-center gap-2" aria-hidden="true">
            {THERAPEUTIC_CATEGORIES.map((c, i) => (
              <span key={c.id} className={`h-1 rounded-full ${i === index ? "w-12 bg-sky" : "w-5 bg-ivory/25"}`} />
            ))}
          </div>
          <h2 className="t-title mt-6 lg:text-[min(3.6vw,4rem)]">{cat.title}</h2>
          <p className="t-lead mt-3 text-sky">{cat.subtitle}</p>
          <p className="t-body mt-5 max-w-[28rem] text-ivory/85">{cat.description}</p>
          <div className="photo mt-8 aspect-[3/2] w-52 rounded-xl">
            <Image
              src={cat.image}
              alt=""
              fill
              sizes="208px"
              // The plasma photograph is cropped to leave out another company's badge.
              className={`object-cover ${cat.image.endsWith("thera-plasma.jpg") ? "origin-bottom scale-125" : ""}`}
            />
          </div>
        </div>
      </div>
    </article>
  );
}

export function Plates() {
  return THERAPEUTIC_CATEGORIES.map((cat, i) => <Plate key={cat.id} index={i} />);
}
