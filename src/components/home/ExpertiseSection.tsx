"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { animate, createTimeline, onScroll, splitText, stagger, utils } from "animejs";
import { BUSINESS_SEGMENTS } from "@/data/company";
import { useMotion, wipe } from "@/lib/motion";
import { Lines, Photo } from "@/components/ui/TextReveal";
import { SupplyRoutes } from "@/components/graphics/SupplyRoutes";
import { Ambient } from "@/components/ambient/Ambient";
import { MoleculeWindow } from "@/components/layout/Night";

const SCENES = ["marketing", "fulfilment", "wholesale", "formulations"] as const;
const REACH = ["Hospitals", "Clinics", "Pharmacies", "Stockists"];

/** Who the wholesale channel reaches, set large. */
function Reach({ on }: { on?: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  useMotion(ref, ({ root, $ }) => {
    if (on === false) return;
    const tl = createTimeline({
      autoplay: on === undefined ? onScroll({ target: root, enter: "82% start", sync: "play none" }) : true,
    });
    tl.add($("[data-rule]"), { scaleX: { from: 0, to: 1 }, duration: 900, delay: stagger(110), ease: "inOut(3)" }, 150);
    tl.add($("[data-name]"), { y: { from: "115%", to: "0%" }, duration: 1050, delay: stagger(110), ease: "out(4)" }, 250);
    tl.init();
  }, [on]);
  return (
    <ul ref={ref}>
      {REACH.map((name) => (
        <li key={name} className="t-display t-serif flex items-center gap-[0.35em] text-midnight lg:py-[0.06em]">
          <span data-rule className="h-px w-[0.9em] shrink-0 origin-left bg-cobalt" aria-hidden="true" />
          <span className="line-mask">
            <span data-name className="block">{name}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Picture({ index, sizes }: { index: number; sizes: string }) {
  const { image, imageAlt } = BUSINESS_SEGMENTS[index];
  return <Image src={image} alt={imageAlt} fill sizes={sizes} className="object-cover" />;
}

/**
 * Four capabilities as one connected sequence. On wide screens a single stage
 * stays beside the copy and hands over from picture to diagram to names to
 * picture as each chapter is read. The page keeps scrolling normally.
 */
export function ExpertiseSection({ heading = true }: { heading?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const last = useRef(0);

  useMotion(ref, ({ $, wide }) => {
    $("[data-chapter]").forEach((chapter, i) => {
      const [number] = chapter.querySelectorAll("[data-number]");
      const summary = chapter.querySelector<HTMLElement>("[data-summary]")!;
      const { words } = splitText(summary, { words: true });
      const tl = createTimeline({
        autoplay: onScroll({ target: chapter.querySelector("[data-copy]")!, enter: "78% start", sync: "play none" }),
        onComplete: utils.cleanInlineStyles,
      });
      tl.add(number, { y: { from: "110%", to: "0%" }, duration: 900, ease: "out(4)" }, 0);
      tl.add(chapter.querySelector("[data-rule]")!, { scaleX: { from: 0, to: 1 }, duration: 1100, ease: "inOut(3)" }, 80);
      tl.add(chapter.querySelectorAll("[data-line]"), { y: { from: "118%", to: "0%" }, duration: 1050, ease: "out(4)" }, 160);
      tl.add(words, { opacity: { from: 0, to: 1 }, y: { from: "0.6em", to: "0em" }, duration: 650, delay: stagger(26), ease: "out(3)" }, 380);
      tl.add(chapter.querySelector("[data-detail]")!, { opacity: { from: 0, to: 1 }, duration: 900, ease: "out(2)" }, 760);
      tl.init();

      if (!wide) return;
      // The chapter that crosses the middle of the screen owns the stage.
      onScroll({
        target: chapter,
        enter: "center start",
        leave: "center end",
        onEnter: () => setActive(i),
      });
      animate($(`[data-progress="${i}"]`), {
        scaleX: { from: 0, to: 1 },
        ease: "linear",
        autoplay: onScroll({ target: chapter, enter: "center start", leave: "center end", sync: true }),
      });
    });
  });

  useEffect(() => {
    if (!stage.current) return;
    const layers = [...stage.current.querySelectorAll<HTMLElement>("[data-layer]")];
    wipe(layers, last.current, active);
    last.current = active;
  }, [active]);

  return (
    <section ref={ref} data-nav="/our-business" className="ground-cool relative pt-16 pb-16 lg:pt-[20vh] lg:pb-[6vh]">
      <Ambient scene="workshop" top="cross" bottom="soft" />
      {heading && (
        <div data-dna-scene="business" className="wrap above pb-16 lg:pb-[10vh]">
          <Lines
            className="t-display max-w-[8em] text-midnight"
            lines={["Connecting the", "pharmaceutical", "ecosystem."]}
          />
          <Link href="/our-business" className="link mt-6 text-midnight">
            Explore capabilities
          </Link>
        </div>
      )}

      <div className="frame relative lg:grid lg:grid-cols-12">
        <div className="hidden lg:col-span-6 lg:block lg:pl-(--gutter)">
          <div className="sticky top-0 z-20 flex h-svh flex-col justify-center pt-20">
            <div ref={stage} className="relative h-[min(68svh,42vw)] w-full">
              <div data-layer className="photo absolute inset-0 rounded-[20px]">
                <div data-inner className="absolute inset-0"><Picture index={0} sizes="50vw" /></div>
              </div>
              <div data-layer className="closed absolute inset-0 flex items-center">
                <SupplyRoutes upright on={active === 1} className="h-full w-[86%]" />
              </div>
              <div data-layer className="closed absolute inset-0 flex items-center">
                <Reach on={active === 2} />
              </div>
              <div data-layer className="closed photo absolute inset-0 rounded-[20px]">
                <div data-inner className="absolute inset-0"><Picture index={3} sizes="50vw" /></div>
              </div>
            </div>
            {/* Where you are in the sequence */}
            <div className="mt-6 grid grid-cols-4 gap-3 text-midnight" aria-hidden="true">
              {BUSINESS_SEGMENTS.map((segment, i) => (
                <div key={segment.number}>
                  <span className="block h-0.5 overflow-hidden bg-midnight/15">
                    <span data-progress={i} className="block h-full origin-left bg-cobalt" style={{ transform: "scaleX(0)" }} />
                  </span>
                  <span className={`mt-2 block text-sm transition-opacity duration-300 ${i === active ? "" : "opacity-55"}`}>
                    {segment.number}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <ol className="above space-y-24 px-(--gutter) lg:col-span-4 lg:col-start-9 lg:space-y-0 lg:pl-0">
          {BUSINESS_SEGMENTS.map((segment, i) => (
            <li
              key={segment.number}
              data-chapter
              data-dna-scene={SCENES[i]}
              className="lg:flex lg:min-h-[90svh] lg:flex-col lg:justify-center"
            >
              {i === 2 && <MoleculeWindow pose="window-b" />}
              <div data-copy data-clear>
                <div className="flex items-center gap-4 text-cobalt" aria-hidden="true">
                  <span className="line-mask">
                    <span data-number className="t-serif block text-3xl">{segment.number}</span>
                  </span>
                  <span data-rule className="h-px flex-1 origin-left bg-cobalt/40" />
                </div>
                <h3 className="t-title mt-3 text-midnight">
                  <span className="line-mask">
                    <span data-line className="block">{segment.title}</span>
                  </span>
                </h3>
                <p data-summary className="t-lead mt-5">{segment.summary}</p>
                <p data-detail className="t-body mt-4 text-ink/75">{segment.detail}</p>
              </div>
              <div className="mt-8 lg:hidden">
                {i === 1 && <SupplyRoutes className="mx-auto max-w-[24rem] sm:max-w-none" />}
                {i === 2 && <Reach />}
                {(i === 0 || i === 3) && (
                  <Photo className="aspect-[5/4]" opens={i ? "left" : "right"}>
                    <Picture index={i} sizes="(max-width: 1023px) 92vw, 1px" />
                  </Photo>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
