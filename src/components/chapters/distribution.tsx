"use client";

import React, { useRef, useState } from "react";
import { animate, onScroll } from "animejs";
import { COMPANY } from "@/data/company";
import { INDIA_STATE_PATHS, INDIA_VIEWBOX } from "@/data/indiaMapPaths";
import { Ambient } from "@/components/ambient/Ambient";
import { TransitMap } from "@/components/graphics/TransitMap";
import { TamilNaduMap, TN_NODES, type TnNode } from "@/components/home/TamilNaduMap";
import { Lines } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

/*
 * Distribution is about place. The map is the opening, not an illustration of
 * it: choosing a city draws its route from Salem.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;

export function DistributionOpening() {
  const [selected, setSelected] = useState<TnNode>(TN_NODES[0]);
  return (
    <header data-night className="on-dark ground-night relative overflow-clip text-ivory lg:min-h-svh">
      <Ambient scene="territory" bottom="soft" />
      <div className="wrap above grid lg:min-h-svh lg:grid-cols-12">
        <div className="flex flex-col pt-32 lg:col-span-5 lg:pt-36 lg:pb-14">
          <h1 className="t-display lg:text-[min(4.4vw,5.75rem)]">
            <span className="line-mask">
              <span className="enter-line" style={css(0, 0)}>
                From regional reach
              </span>
            </span>
            <span className="line-mask">
              <span className="enter-line t-serif italic" style={css(0, 1)}>
                to wider possibilities.
              </span>
            </span>
          </h1>
          <p className="enter-fade t-body mt-6 max-w-[30rem] text-ivory/85" style={css(0, 0)}>
            Anchored in Tamil Nadu with direct stockist, CFA fulfilment, and
            regional wholesale channels, with a long-term ambition for Pan-India
            reach.
          </p>
          <ul aria-label="Distribution locations" className="enter-fade mt-10 lg:mt-auto lg:pt-10" style={css(0, 2)}>
            {TN_NODES.map((node) => {
              const on = node.id === selected.id;
              return (
                <li key={node.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(node)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setSelected(node)}
                    className="flex min-h-12 w-full items-center gap-4 text-left"
                  >
                    <span
                      className={`h-px shrink-0 bg-sky transition-[width] duration-500 ease-(--ease) ${on ? "w-12" : "w-4"}`}
                      aria-hidden="true"
                    />
                    <span className={`text-xl transition-colors duration-300 ${on ? "text-ivory" : "text-ivory/70"}`}>
                      {node.label}
                    </span>
                    <span className={`ml-auto text-right text-sm text-sky transition-opacity duration-300 sm:ml-0 ${on ? "" : "lg:opacity-0"}`}>
                      {node.role}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="enter-fade -mx-(--gutter) pb-10 lg:col-span-7 lg:mr-[-6vw] lg:ml-0 lg:self-center lg:pb-0" style={css(0, 0)}>
          <TamilNaduMap tone="dark" selectedId={selected.id} onSelect={setSelected} className="mx-auto block h-auto w-full max-w-[104svh] overflow-visible" />
        </div>
      </div>
    </header>
  );
}

const CHANNEL_LABEL =
  "KALAR PHARMA supplies stockists directly and through a carrying and forwarding agent (CFA). Stockists supply hospitals, clinics and pharmacies.";

export function Channel() {
  const ends = ["Hospitals", "Clinics", "Pharmacies"];
  const via = "M150 220V130Q150 90 190 90H550Q590 90 590 130V220";
  const direct = "M150 220V310Q150 350 190 350H550Q590 350 590 310V220";
  const branch = (i: number) =>
    i === 1 ? "M590 220H930" : `M590 220H720Q760 220 760 ${i ? 260 : 180}V${i ? 310 : 130}Q760 ${i ? 350 : 90} 800 ${i ? 350 : 90}H930`;
  const down = (i: number) =>
    i === 1 ? "M180 350V560" : `M180 350V420Q180 450 ${i ? 210 : 150} 450H${i ? 270 : 90}Q${i ? 300 : 60} 450 ${i ? 300 : 60} 480V560`;
  return (
    <section className="ground-cool relative">
      <Ambient scene="survey" top="soft" bottom="soft" />
      <div className="wrap above py-24 lg:py-36">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-0">
          <Lines className="t-title text-midnight lg:col-span-5 lg:text-[3.5rem]" lines={["Tamil Nadu regional focus."]} />
          <p className="t-lead max-w-[38rem] lg:col-span-6 lg:col-start-7">
            Coordinated from Salem, Tamil Nadu, our distribution approach focuses
            on reliable stockist fulfilment, CFA coordination, and regional
            wholesale supply for hospitals, clinics, and pharmacies.
          </p>
        </div>
        <TransitMap
          className="mt-12 hidden sm:block lg:mt-16"
          viewBox="30 40 1080 360"
          label={CHANNEL_LABEL}
          textSize={24}
          lines={[
            { d: via },
            { d: direct, tone: "second", at: 0.2 },
            ...ends.map((_, i) => ({ d: branch(i), tone: "branch" as const, at: 1 + i * 0.12 })),
          ]}
          stops={[
            { x: 150, y: 220, label: "KALAR", dx: 30, dy: 8, hub: true, at: 0 },
            { x: 370, y: 90, label: "CFA", dy: -26, anchor: "middle", at: 0.6 },
            { x: 370, y: 350, label: "Direct", dy: 42, anchor: "middle", at: 0.7 },
            { x: 590, y: 220, label: "Stockist", dx: -30, dy: 8, anchor: "end", hub: true, at: 1.1 },
            ...ends.map((label, i) => ({ x: 930, y: 90 + i * 130, label, dx: 26, dy: 8, at: 1.8 + i * 0.12 })),
          ]}
          journeys={[via, direct]}
        />
        <TransitMap
          className="mx-auto mt-12 max-w-[24rem] sm:hidden"
          viewBox="0 0 360 620"
          label={CHANNEL_LABEL}
          textSize={18}
          lines={[
            { d: "M180 50H110Q80 50 80 80V320Q80 350 110 350H180" },
            { d: "M180 50H250Q280 50 280 80V320Q280 350 250 350H180", tone: "second", at: 0.2 },
            ...ends.map((_, i) => ({ d: down(i), tone: "branch" as const, at: 1 + i * 0.12 })),
          ]}
          stops={[
            { x: 180, y: 50, label: "KALAR", dy: 42, anchor: "middle", hub: true, at: 0 },
            { x: 80, y: 200, label: "CFA", dx: 20, dy: 6, at: 0.6 },
            { x: 280, y: 200, label: "Direct", dx: -20, dy: 6, anchor: "end", at: 0.7 },
            { x: 180, y: 350, label: "Stockist", dy: -28, anchor: "middle", hub: true, at: 1.1 },
            ...ends.map((label, i) => ({ x: 60 + i * 120, y: 560, label, dy: 38, anchor: "middle" as const, at: 1.8 + i * 0.12 })),
          ]}
          journeys={["M180 50H110Q80 50 80 80V320Q80 350 110 350H180"]}
        />
      </div>
    </section>
  );
}

/** States in order of how far their outline starts from Salem. */
const SALEM = TN_NODES[0];
const OUTWARDS = INDIA_STATE_PATHS.map((state) => {
  const [x, y] = state.d.match(/-?\d+(?:\.\d+)?/g)!.slice(0, 2).map(Number);
  return { ...state, reach: Math.hypot(x - SALEM.x, y - SALEM.y) };
});

export function Expansion() {
  const ref = useRef<SVGSVGElement>(null);
  useMotion(ref as unknown as React.RefObject<HTMLElement | null>, ({ root, $ }) => {
    animate($("[data-reach]"), {
      opacity: { from: 0, to: 1 },
      duration: 900,
      delay: (el: unknown) => 300 + Number((el as SVGElement).dataset.reach) * 4,
      ease: "out(2)",
      autoplay: onScroll({ target: root, enter: "68% start", sync: "play none" }),
    });
  });
  return (
    <section data-night className="on-dark ground-deep text-ivory">
      <div className="wrap above grid items-center gap-14 py-24 lg:grid-cols-12 lg:gap-0 lg:py-32">
        <div className="lg:col-span-5">
          <Lines className="t-display lg:text-[min(4.4vw,5.75rem)]" lines={["Strategic expansion direction."]} />
          <div className="mt-12 space-y-10">
            {[...COMPANY.futureExpansion].reverse().map((item) => (
              <div key={item.title}>
                <h3 className="t-title">{item.title}</h3>
                <p className="t-body mt-3 max-w-[28rem] text-ivory/85">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
        <figure className="lg:col-span-6 lg:col-start-7">
          <svg
            ref={ref}
            viewBox={INDIA_VIEWBOX}
            role="img"
            aria-label="Map of India. Tamil Nadu is the current market; the other states are outlined as a future ambition."
            className="mx-auto block max-h-[82svh] w-full"
          >
            {OUTWARDS.map(({ id, d, reach }) =>
              id === "Tamil Nadu" ? (
                <path key={id} d={d} fill="#A9C0EC" />
              ) : (
                <path key={id} data-reach={Math.round(reach)} d={d} fill="#20344F" stroke="#6f8cc0" strokeWidth={0.7} />
              )
            )}
          </svg>
          <figcaption className="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-ivory/85">
            <span className="flex items-center gap-2.5">
              <span className="h-3 w-3 bg-sky" aria-hidden="true" /> Tamil Nadu, our initial market
            </span>
            <span className="flex items-center gap-2.5">
              <span className="h-3 w-3 border border-[#6f8cc0] bg-[#20344F]" aria-hidden="true" /> Future ambition
            </span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
