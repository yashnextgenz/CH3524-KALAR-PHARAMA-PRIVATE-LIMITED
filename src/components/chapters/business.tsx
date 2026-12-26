"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { animate, createTimeline, onScroll, stagger } from "animejs";
import { BUSINESS_SEGMENTS, TARGET_CUSTOMERS } from "@/data/company";
import { Ambient } from "@/components/ambient/Ambient";
import { TransitMap } from "@/components/graphics/TransitMap";
import { Lines, Photo } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";
import { useReadingIndex } from "./useReadingIndex";

/*
 * Business is about operations. One working line runs through the page: four
 * stations in the opening, the same four down the side of the capabilities, and
 * a branch to each kind of customer at the end.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;
const anchor = (number: string) => `capability-${number}`;

export function BusinessOpening() {
  return (
    <header data-night className="on-dark relative bg-deep text-ivory lg:grid lg:min-h-svh lg:grid-cols-12">
      <Ambient scene="operations" bottom="soft" />
      <div className="above flex flex-col px-(--gutter) pt-32 pb-14 lg:col-span-8 lg:pt-40 lg:pb-16">
        <h1 className="t-display max-w-[11em] lg:text-[min(4.9vw,6.25rem)]">
          <span className="line-mask">
            <span className="enter-line" style={css(0, 0)}>
              Connecting the pharmaceutical ecosystem with discipline and care.
            </span>
          </span>
        </h1>
        <p className="enter-fade t-lead mt-7 max-w-[36rem] text-ivory/85" style={css(0, 0)}>
          Structured across pharmaceutical marketing, direct stockist and CFA
          fulfilment, regional wholesale distribution, and third-party
          formulations.
        </p>

        <nav aria-label="Capabilities" className="relative mt-14 lg:mt-auto lg:pt-16">
          <span
            className="enter-rule absolute top-2 bottom-8 left-[7px] w-0.5 origin-top bg-sky/60 lg:hidden"
            style={{ ...css(0.6), "--sx": 1, "--sy": 0 } as React.CSSProperties}
            aria-hidden="true"
          />
          <span
            className="enter-rule absolute top-[4.4375rem] right-0 left-0 hidden h-0.5 origin-left bg-sky/60 lg:-right-(--gutter) lg:block"
            style={css(0.6)}
            aria-hidden="true"
          />
          <ol className="relative space-y-5 lg:grid lg:grid-cols-4 lg:space-y-0">
            {BUSINESS_SEGMENTS.map((segment, i) => (
              <li key={segment.number}>
                <a href={`#${anchor(segment.number)}`} className="group flex gap-5 lg:block lg:pr-6">
                  <span
                    className="enter-mark mt-1 block h-4 w-4 shrink-0 rounded-full border-[3px] border-sky bg-deep transition-colors duration-300 group-hover:bg-sky lg:mt-0"
                    style={css(0.8 + i * 0.22)}
                    aria-hidden="true"
                  />
                  <span className="enter-mark block text-lg leading-snug transition-colors duration-300 group-hover:text-sky lg:mt-5" style={css(0.9 + i * 0.22)}>
                    {segment.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      <div className="relative h-[70vw] overflow-clip lg:col-span-4 lg:h-auto">
        <div className="enter-photo absolute inset-0">
          <Image
            src="/images/cap-fulfilment.jpg"
            alt={BUSINESS_SEGMENTS[1].imageAlt}
            fill
            preload
            sizes="(max-width: 1024px) 100vw, 34vw"
            className="object-cover object-[50%_30%]"
          />
        </div>
        {/* The menu crosses the photograph on wide screens */}
        <div className="absolute inset-x-0 top-0 hidden h-44 bg-[linear-gradient(180deg,rgba(14,26,46,0.92)_0%,rgba(14,26,46,0.78)_45%,transparent_100%)] lg:block" aria-hidden="true" />
      </div>
    </header>
  );
}

function Fulfilment() {
  return (
    <TransitMap
      viewBox="0 0 560 400"
      label="KALAR PHARMA supplies stockists by two routes: directly, and through a carrying and forwarding agent (CFA)."
      lines={[
        { d: "M90 200V120Q90 90 120 90H440Q470 90 470 120V200" },
        { d: "M90 200V280Q90 310 120 310H440Q470 310 470 280V200", tone: "second", at: 0.2 },
      ]}
      stops={[
        { x: 90, y: 200, label: "KALAR", dx: 28, dy: 8, hub: true, at: 0 },
        { x: 280, y: 90, label: "CFA", dy: -28, anchor: "middle", at: 0.7 },
        { x: 280, y: 310, label: "Direct", dy: 44, anchor: "middle", at: 0.8 },
        { x: 470, y: 200, label: "Stockist", dx: -28, dy: 8, anchor: "end", hub: true, at: 1.2 },
      ]}
      journeys={[
        "M90 200V120Q90 90 120 90H440Q470 90 470 120V200",
        "M90 200V280Q90 310 120 310H440Q470 310 470 280V200",
      ]}
      textSize={24}
    />
  );
}

function Wholesale() {
  const ends = ["Hospitals", "Clinics", "Pharmacies", "Stockists"];
  const y = (i: number) => 60 + i * 94;
  const branch = (i: number) =>
    i === 1 || i === 2
      ? `M40 201H177Q200 201 200 ${i === 1 ? 178 : 224}T223 ${y(i)}H350`
      : `M40 201H170Q200 201 200 ${i ? 231 : 171}V${i ? y(i) - 30 : y(i) + 30}Q200 ${y(i)} 230 ${y(i)}H350`;
  return (
    <TransitMap
      viewBox="0 0 560 400"
      label="Regional wholesale distribution reaches hospitals, clinics, pharmacies and stockists."
      lines={ends.map((_, i) => ({ d: branch(i), tone: i % 2 ? "second" : "main", at: i * 0.16 }))}
      stops={[
        { x: 40, y: 201, label: "KALAR", dx: -14, dy: -30, hub: true, at: 0 },
        ...ends.map((label, i) => ({ x: 350, y: y(i), label, dx: 26, dy: 8, at: 0.9 + i * 0.16 })),
      ]}
      journeys={[branch(0), branch(3)]}
      textSize={24}
    />
  );
}

function Picture({ index, opens }: { index: number; opens: "left" | "right" }) {
  const { image, imageAlt } = BUSINESS_SEGMENTS[index];
  return (
    <Photo className="aspect-[5/4]" opens={opens}>
      <Image src={image} alt={imageAlt} fill sizes="(max-width: 1023px) 86vw, 42vw" className="object-cover" />
    </Photo>
  );
}

const SHOWS = [
  <Picture key="1" index={0} opens="left" />,
  <Fulfilment key="2" />,
  <Wholesale key="3" />,
  <Picture key="4" index={3} opens="right" />,
];

export function Capabilities() {
  const ref = useRef<HTMLOListElement>(null);
  const active = useReadingIndex(ref);

  useMotion(ref, ({ root, $ }) => {
    animate($("[data-line-done]"), {
      scaleY: { from: 0, to: 1 },
      ease: "linear",
      autoplay: onScroll({ target: root, enter: "center start", leave: "center end", sync: true }),
    });
    $("[data-step]").forEach((step) => {
      animate(step.querySelectorAll("[data-number]"), {
        y: { from: "105%", to: "0%" },
        duration: 1000,
        ease: "out(4)",
        autoplay: onScroll({ target: step, enter: "76% start", sync: "play none" }),
      });
    });
  });

  return (
    <section className="ground-cool relative">
      <Ambient scene="workshop" top="soft" bottom="soft" />
      <div className="wrap above py-20 lg:py-32">
        <ol ref={ref} className="relative space-y-24 lg:space-y-0">
          <li className="absolute top-0 bottom-0 left-[7px] w-0.5 bg-midnight/15" role="presentation">
            <span data-line-done className="block h-full origin-top bg-cobalt" />
          </li>
          {BUSINESS_SEGMENTS.map((segment, i) => (
            <li
              key={segment.number}
              id={anchor(segment.number)}
              data-step
              className="relative grid scroll-mt-24 gap-8 pl-9 lg:min-h-[86svh] lg:grid-cols-12 lg:items-center lg:gap-0 lg:pl-20"
            >
              <span
                className={`absolute top-3 left-0 h-4 w-4 rounded-full border-[3px] border-cobalt transition-colors duration-500 lg:top-1/2 lg:-mt-2 ${
                  i <= active ? "bg-cobalt" : "bg-ivory"
                }`}
                aria-hidden="true"
              />
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
                <span className="line-mask" aria-hidden="true">
                  <span data-number className="t-serif block text-6xl leading-none text-cobalt lg:text-[7rem]">
                    {segment.number}
                  </span>
                </span>
                <h2 className="t-title mt-4 text-midnight">{segment.title}</h2>
                <p className="t-lead mt-5 max-w-[28rem]">{segment.summary}</p>
                <p className="t-body mt-4 max-w-[28rem] text-ink/75">{segment.detail}</p>
              </div>
              <div className={i % 2 ? "lg:order-1 lg:col-span-6 lg:row-start-1" : "lg:col-span-6 lg:col-start-7"}>
                {SHOWS[i]}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Where the line ends: a branch to each kind of customer. */
export function Partners() {
  const ref = useRef<HTMLDListElement>(null);
  useMotion(ref, ({ root, $ }) => {
    const tl = createTimeline({
      autoplay: onScroll({ target: root, enter: "74% start", sync: "play none" }),
    });
    tl.add($("[data-trunk]"), { scaleY: { from: 0, to: 1 }, duration: 1500, ease: "inOut(3)" }, 0);
    tl.add($("[data-branch]"), { scaleX: { from: 0, to: 1 }, duration: 700, delay: stagger(190), ease: "out(3)" }, 350);
    tl.add($("[data-customer]"), { opacity: { from: 0, to: 1 }, x: { from: -18, to: 0 }, duration: 800, delay: stagger(190), ease: "out(4)" }, 600);
    tl.init();
  });
  return (
    <section data-night className="on-dark ground-deep text-ivory">
      <div className="wrap above grid gap-14 py-24 lg:grid-cols-12 lg:gap-0 lg:py-36">
        <Lines className="t-title lg:col-span-4 lg:text-[3.5rem]" lines={["Partners across the healthcare spectrum."]} />
        <dl ref={ref} className="relative lg:col-span-7 lg:col-start-6">
          <span data-trunk className="absolute top-0 bottom-[3.75rem] left-0 w-0.5 origin-top bg-sky/60" aria-hidden="true" />
          {TARGET_CUSTOMERS.map((customer) => (
            <div key={customer.title} className="relative pt-4 pb-6 pl-14 lg:pb-9 lg:pl-28">
              <span data-branch className="absolute top-[2.1rem] left-0 h-0.5 w-9 origin-left bg-sky/60 lg:top-[2.4rem] lg:w-20" aria-hidden="true" />
              <div data-customer>
                <dt className="t-title t-serif">{customer.title}</dt>
                <dd className="t-body mt-2 max-w-[32rem] text-ivory/85">{customer.description}</dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
