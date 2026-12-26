"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { animate, onScroll, splitText, stagger } from "animejs";
import { BRAND_PORTFOLIO } from "@/data/company";
import { useDiagram } from "@/components/graphics/useDiagram";
import { Photo } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";
import { useReadingIndex } from "./useReadingIndex";

/*
 * Brands is about products. The graphics come from how medicines are packed: a
 * blister strip to choose from, and the flat outline of a carton round each
 * picture. No pack artwork is shown, because none has been supplied.
 */

const css = (d: number, i?: number) => ({ "--d": `${d}s`, "--i": i }) as React.CSSProperties;

export function BrandsOpening() {
  const [open, setOpen] = useState(0);
  return (
    <header className="wrap above pt-32 pb-20 lg:flex lg:min-h-svh lg:flex-col lg:pt-32 lg:pb-12">
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-0">
        <h1 className="t-display text-midnight lg:col-span-7">
          <span className="line-mask">
            <span className="enter-line" style={css(0, 0)}>
              Five brands.
            </span>
          </span>
          <span className="line-mask">
            <span className="enter-line t-serif italic" style={css(0, 1)}>
              One shared commitment.
            </span>
          </span>
        </h1>
        <p className="enter-fade t-body max-w-[26rem] text-ink/80 lg:col-span-4 lg:col-start-9" style={css(0, 0)}>
          Specifications, therapeutic classification, and pack details will be
          added as each brand&apos;s assets are released. Photographs are
          illustrative and do not show product packaging.
        </p>
      </div>

      {/* A strip of five cavities, perforated between them */}
      <nav aria-label="Brands" className="mt-10 lg:mt-12 lg:flex lg:flex-1">
        <ul className="enter-fade rounded-[28px] border border-midnight/10 bg-mist lg:flex lg:w-full" style={css(0, 0)}>
          {BRAND_PORTFOLIO.map((brand, i) => (
            <li
              key={brand.slug}
              className="cavity border-midnight/30 not-last:border-b not-last:border-dashed lg:not-last:border-r lg:not-last:border-b-0"
              data-open={i === open}
            >
              <a
                href={`#${brand.slug}`}
                onPointerEnter={() => setOpen(i)}
                onFocus={() => setOpen(i)}
                className="group flex h-full items-center gap-5 p-4 lg:flex-col lg:items-stretch lg:gap-0 lg:p-5"
              >
                <span
                  className="enter-wipe photo block h-16 w-28 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(25_43_69/0.15)] sm:h-20 sm:w-40 lg:h-auto lg:min-h-[17rem] lg:w-full lg:flex-1"
                  style={css(0.4 + i * 0.1)}
                >
                  <Image
                    src={brand.image}
                    alt=""
                    fill
                    preload={i === 0}
                    loading={i ? "eager" : undefined}
                    sizes="(max-width: 1023px) 160px, 36vw"
                    className="object-cover"
                  />
                </span>
                <span className="t-serif text-[1.75rem] text-midnight transition-colors duration-300 group-hover:text-cobalt lg:mt-4 lg:text-center lg:text-[min(2vw,2rem)]">
                  {brand.name}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

/** A tuck-end carton laid flat. Solid lines are cut, dashed lines are folded. */
function Carton({ flip, children }: { flip: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useDiagram(ref);
  const cut = { className: "draw", pathLength: 1, fill: "none", stroke: "#3158A5", strokeWidth: 2.5 } as const;
  const fold = { className: "pop", fill: "none", stroke: "#3158A5", strokeWidth: 2.5, strokeDasharray: "12 9" } as const;
  return (
    <div ref={ref} className="relative aspect-[16/11]">
      <svg viewBox="0 0 1600 1100" className={`absolute inset-0 h-full w-full ${flip ? "-scale-x-100" : ""}`} aria-hidden="true">
        <path {...cut} d="M60 150 96 40Q100 24 116 24H1384Q1400 24 1404 40L1440 150" />
        <path {...cut} style={css(0.2)} d="M60 950 96 1060Q100 1076 116 1076H1384Q1400 1076 1404 1060L1440 950" />
        <path {...cut} style={css(0.4)} d="M1440 150 1540 200V900L1440 950" />
        <path {...cut} style={css(0.4)} d="M60 150V950" />
        <path {...fold} style={css(1)} d="M60 150H1440" />
        <path {...fold} style={css(1.1)} d="M1440 150V950" />
        <path {...fold} style={css(1.2)} d="M60 950H1440" />
      </svg>
      <div className={`absolute inset-y-[15.2%] ${flip ? "right-[4.9%] left-[11.2%]" : "right-[11.2%] left-[4.9%]"}`}>
        {children}
      </div>
    </div>
  );
}

export function Portfolio() {
  const ref = useRef<HTMLDivElement>(null);
  const active = useReadingIndex(ref);

  useMotion(ref, ({ $ }) => {
    $("[data-name]").forEach((name) => {
      const { chars } = splitText(name, { chars: true });
      animate(chars, {
        y: { from: "108%", to: "0%" },
        duration: 950,
        delay: stagger(34),
        ease: "out(4)",
        autoplay: onScroll({ target: name.parentElement!, enter: "92% start", sync: "play none" }),
      });
    });
  });

  return (
    <section className="wrap above lg:grid lg:grid-cols-12" aria-label="Brand portfolio">
      <nav aria-label="Brands, quick access" className="hidden lg:col-span-2 lg:block">
        <ul className="sticky top-[34vh] space-y-1">
          {BRAND_PORTFOLIO.map((brand, i) => (
            <li key={brand.slug}>
              <a
                href={`#${brand.slug}`}
                aria-current={i === active ? "true" : undefined}
                className={`flex min-h-9 items-center gap-3 transition-colors duration-300 ${
                  i === active ? "text-cobalt" : "text-ink/70 hover:text-cobalt"
                }`}
              >
                <span
                  className={`h-2.5 rounded-full border border-current transition-[width,background-color] duration-500 ease-(--ease) ${
                    i === active ? "w-7 bg-cobalt" : "w-2.5"
                  }`}
                  aria-hidden="true"
                />
                {brand.name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div ref={ref} className="space-y-20 pb-20 lg:col-span-9 lg:col-start-4 lg:space-y-[16vh] lg:pb-[14vh]">
        {BRAND_PORTFOLIO.map((brand, i) => (
          <article key={brand.slug} id={brand.slug} data-step className="scroll-mt-24">
            <Carton flip={i % 2 === 1}>
              <Photo className="h-full" opens={i % 2 ? "left" : "right"}>
                <Image src={brand.image} alt="" fill sizes="(max-width: 1023px) 80vw, 58vw" className="object-cover" />
              </Photo>
            </Carton>
            <h2 className={`mt-2 ${i % 2 ? "text-right" : ""}`}>
              <span className="line-mask">
                <span data-name className="t-serif block text-[clamp(3rem,14vw,6rem)] leading-none text-midnight lg:text-[min(9.5vw,11rem)]">
                  {brand.name}
                </span>
              </span>
            </h2>
          </article>
        ))}
        <p className="max-w-[44rem] text-sm leading-relaxed text-ink/75">
          Regulatory and information notice: product information on this website
          is intended strictly for corporate and business communication with
          authorized healthcare professionals, stockists, and institutional
          partners.
        </p>
      </div>
    </section>
  );
}
