"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { animate, onScroll, splitText, stagger, utils } from "animejs";
import { THERAPEUTIC_CATEGORIES } from "@/data/company";
import { SegmentDiagram } from "@/components/graphics/SegmentDiagram";
import { smoothScrollTo } from "@/components/ui/SmoothScrollProvider";
import { Lines } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

const COUNT = THERAPEUTIC_CATEGORIES.length;

/**
 * Wide screens: the stage is held with `position: sticky` while scrolling steps
 * through the four segments. Small screens read them one after another.
 */
export function TherapeuticSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const bars = [...track.querySelectorAll<HTMLElement>("[data-progress]")];
    // Position, not motion: this stays on with reduced motion too.
    const observer = onScroll({
      target: track,
      enter: "start start",
      leave: "end end",
      sync: true,
      onUpdate: (self) => {
        const at = self.progress * COUNT;
        setActive(Math.min(COUNT - 1, Math.floor(at)));
        bars.forEach((bar, i) => {
          bar.style.transform = `scaleX(${Math.min(1, Math.max(0, at - i))})`;
        });
      },
    });
    return () => {
      observer.revert();
    };
  }, []);

  // The words of the segment that has just become active arrive in order.
  useMotion(trackRef, ({ $ }) => {
    const [text] = $(`[data-segment="${active}"]`);
    if (!text) return;
    const { words } = splitText(text, { words: true });
    animate(words, {
      opacity: { from: 0, to: 1 },
      y: { from: "0.6em", to: "0em" },
      duration: 600,
      delay: stagger(22, { start: 220 }),
      ease: "out(3)",
      onComplete: utils.cleanInlineStyles,
    });
  }, [active]);

  const goTo = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const top = track.getBoundingClientRect().top + window.scrollY;
    smoothScrollTo(top + ((track.offsetHeight - window.innerHeight) * (idx + 0.5)) / COUNT);
  };

  return (
    <section data-nav="/therapeutics" className="relative">
      <div
        data-dna-scene="therapeutic"
        className="wrap above flex flex-col justify-center pb-16 lg:min-h-[78svh] lg:pb-0"
      >
        <Lines
          className="t-display max-w-[9.5em]"
          lines={["Focused on", "essential", "therapeutic", "segments."]}
        />
        <Link href="/therapeutics" className="link mt-7 self-start">
          View the portfolio
        </Link>
      </div>

      {/* Wide */}
      <div
        ref={trackRef}
        data-dna-scene="segments"
        className="relative hidden lg:block"
        style={{ height: `${COUNT * 75}svh` }}
      >
        <div className="sticky top-0 z-20 flex h-svh items-center">
          <div className="wrap grid grid-cols-12 items-center">
            <ol className="col-span-5">
              {THERAPEUTIC_CATEGORIES.map((cat, idx) => {
                const on = idx === active;
                return (
                  <li key={cat.id} className="relative pl-14">
                    <span className={`absolute top-4 left-0 text-sm transition-opacity duration-500 ${on ? "" : "opacity-55"}`} aria-hidden="true">
                      {cat.code}
                    </span>
                    <h3>
                      <button
                        type="button"
                        onClick={() => goTo(idx)}
                        aria-expanded={on}
                        className={`t-title py-2.5 text-left transition-colors duration-500 ${
                          on ? "text-ivory" : "text-ivory/55 hover:text-ivory"
                        }`}
                      >
                        {cat.title}
                      </button>
                    </h3>
                    <div
                      className={`grid transition-[grid-template-rows,opacity,visibility] duration-700 ease-(--ease) ${
                        on
                          ? "visible grid-rows-[1fr] opacity-100"
                          : "invisible grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <span className="mt-1 block h-px w-full max-w-[27rem] bg-ivory/20" aria-hidden="true">
                          <span data-progress className="block h-full origin-left bg-sky" style={{ transform: "scaleX(0)" }} />
                        </span>
                        <p className="t-lead pt-3 text-sky">{cat.subtitle}</p>
                        <p data-segment={idx} className="t-body max-w-[27rem] pt-3 pb-7 text-ivory/85">
                          {cat.description}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
            <figure className="col-span-5 col-start-6">
              <div className="relative mx-auto aspect-square w-full max-w-[74svh]">
                {THERAPEUTIC_CATEGORIES.map((cat, idx) => (
                  <div
                    key={cat.id}
                    aria-hidden={idx !== active}
                    className={`absolute inset-0 transition-opacity ${
                      idx === active ? "opacity-100 delay-200 duration-500" : "opacity-0 duration-200"
                    }`}
                  >
                    <SegmentDiagram id={cat.id} on={idx === active} />
                  </div>
                ))}
              </div>
              <figcaption data-clear className="mt-2 text-center text-sm text-ivory/70">
                Schematic, for illustration only
              </figcaption>
            </figure>
          </div>
        </div>
      </div>

      {/* Small */}
      <div className="wrap above space-y-24 lg:hidden">
        {THERAPEUTIC_CATEGORIES.map((cat) => (
          <article key={cat.id}>
            <SegmentDiagram id={cat.id} className="mx-auto max-w-[30rem]" />
            <h3 className="t-title mt-8">{cat.title}</h3>
            <p className="t-lead mt-2 text-sky">{cat.subtitle}</p>
            <p className="t-body mt-3 max-w-[34rem] text-ivory/85">{cat.description}</p>
          </article>
        ))}
        <p className="text-sm text-ivory/70">Schematics, for illustration only</p>
      </div>
    </section>
  );
}
