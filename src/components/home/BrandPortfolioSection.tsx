"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { animate, onScroll, splitText, stagger, utils } from "animejs";
import { BRAND_PORTFOLIO } from "@/data/company";
import { Lines } from "@/components/ui/TextReveal";
import { Ambient } from "@/components/ambient/Ambient";
import { MoleculeWindow } from "@/components/layout/Night";
import { useMotion, wipe } from "@/lib/motion";

/** The five names are the picture. Reading or pointing at one shows its image. */
export function BrandPortfolioSection() {
  const listRef = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);

  const stage = useRef<HTMLDivElement>(null);
  const last = useRef(0);

  useMotion(listRef, ({ $, wide }) => {
    $("li").forEach((row, idx) => {
      const name = row.querySelector<HTMLElement>("[data-name]")!;
      const { chars } = splitText(name, { chars: true });
      animate(chars, {
        y: { from: "105%", to: "0%" },
        duration: 950,
        delay: stagger(34),
        ease: "out(4)",
        autoplay: onScroll({ target: row, enter: "90% start", sync: "play none" }),
        onComplete: utils.cleanInlineStyles,
      });
      if (wide)
        onScroll({ target: row, enter: "56% start", leave: "56% end", onEnter: () => setActive(idx) });
    });
  });

  useEffect(() => {
    if (!stage.current) return;
    wipe([...stage.current.querySelectorAll<HTMLElement>("[data-layer]")], last.current, active);
    last.current = active;
  }, [active]);

  return (
    <section data-nav="/products" className="relative">
      <Ambient scene="gallery" top="cross" bottom="soft" />
      <div data-dna-scene="brands" className="wrap above pt-10 lg:pt-[8vh]">
        <Lines
          className="t-display text-midnight"
          lines={[
            "Five brands.",
            <span key="b" className="t-serif italic">
              One shared commitment.
            </span>,
          ]}
        />
      </div>

      <div
        data-dna-scene="names"
        className="wrap above mt-14 lg:mt-[24vh] lg:grid lg:grid-cols-12"
      >
        <ul ref={listRef} className="lg:col-span-6">
          {BRAND_PORTFOLIO.map((brand, idx) => (
            <li key={brand.slug}>
              <Link
                href={`/products#${brand.slug}`}
                onPointerEnter={() => setActive(idx)}
                onFocus={() => setActive(idx)}
                className={`brand-row flex items-center justify-between gap-4 py-3 text-midnight transition-opacity duration-500 lg:justify-start lg:py-[2.4vh] ${
                  idx === active ? "" : "lg:opacity-55"
                }`}
              >
                <span data-clear className="line-mask">
                  <span data-name className="t-serif block text-[clamp(2.25rem,10.4vw,4.5rem)] leading-none lg:text-[min(6.3vw,8.5rem)]">
                    {brand.name}
                  </span>
                </span>
                <ArrowRight className="brand-arrow hidden h-9 w-9 shrink-0 stroke-1 lg:block" aria-hidden="true" />
                <span className="photo block rounded-lg h-16 w-20 shrink-0 sm:h-24 sm:w-36 lg:hidden">
                  <Image src={brand.image} alt="" fill sizes="144px" className="object-cover" />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden lg:col-span-4 lg:col-start-9 lg:block">
          <div className="sticky top-[16vh]">
            <div ref={stage} className="relative aspect-[4/5] max-h-[72vh] w-full">
              {BRAND_PORTFOLIO.map((brand, idx) => (
                <div key={brand.slug} data-layer className={`photo absolute inset-0 rounded-[20px] ${idx ? "closed" : ""}`}>
                  <div data-inner className="absolute inset-0">
                    <Image src={brand.image} alt="" fill sizes="36vw" className="object-cover" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap above mt-10 lg:mt-16">
        <p data-clear className="t-body max-w-[32rem] text-ink/75">
          Specifications, therapeutic classification, and pack details will be
          added as each brand&apos;s assets are released. Photographs are
          illustrative and do not show product packaging.
        </p>
        <Link href="/products" className="link mt-3 text-midnight">
          All brands
        </Link>
      </div>
      <MoleculeWindow />
    </section>
  );
}
