"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { BRAND_PORTFOLIO } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";

gsap.registerPlugin(ScrollTrigger);

export function BrandPortfolioSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current || !trackRef.current) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      if (!track) return;

      const getScrollAmount = () => -(track.scrollWidth - window.innerWidth + 96);

      gsap.to(track, {
        x: getScrollAmount,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: () => `+=${Math.abs(getScrollAmount())}`,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative z-20 overflow-hidden border-t border-[#E7E6E0] bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-14"
    >
      <div className="relative z-20 mx-auto w-full max-w-[1400px] px-6 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-[#E7E6E0] pb-6 lg:mb-10 lg:flex-row lg:items-end">
          <div>
            <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
              04 — Brand Portfolio
            </p>
            <h2 className="font-primary text-4xl leading-[1.06] font-light tracking-[-0.025em] sm:text-5xl">
              Five brands.{" "}
              <span className="font-editorial italic font-normal text-[#192B45]">
                One shared commitment.
              </span>
            </h2>
          </div>

          <Link
            href="/products"
            className="editorial-link text-xs font-semibold tracking-[0.18em] text-[#181A1C] uppercase"
          >
            <span>All Brands</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Desktop: Interaction B — Horizontal Scroll Gallery */}
      <div className="relative z-20 hidden lg:block">
        <div
          ref={trackRef}
          className="flex w-max items-stretch gap-12 pl-12 pr-24"
        >
          {BRAND_PORTFOLIO.map((brand) => (
            <article
              key={brand.slug}
              className="group flex w-[40vw] max-w-[540px] shrink-0 flex-col justify-between border-r border-[#E7E6E0] pr-12 2xl:max-w-[680px]"
            >
              <div className="relative aspect-[16/9] max-h-[42vh] w-full overflow-hidden bg-[#F5F3ED]">
                <Image
                  src={brand.image}
                  alt={`${brand.name} abstract editorial placeholder`}
                  fill
                  sizes="42vw"
                  className="object-cover opacity-85 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <div
                  className="absolute inset-0 bg-[#181A1C]/15"
                  aria-hidden="true"
                />
                <span className="absolute top-5 left-5 bg-[#F5F3ED]/95 px-3 py-1 text-[11px] font-medium tracking-[0.2em] text-[#181A1C] uppercase">
                  {brand.index}
                </span>
              </div>

              <div className="mt-6 space-y-2">
                <h3 className="font-editorial text-4xl font-normal tracking-tight text-[#181A1C] xl:text-5xl">
                  {brand.name}
                </h3>
                <p className="max-w-md text-sm leading-relaxed text-[#181A1C]/70">
                  {brand.note}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Mobile & Tablet: Clean Natural Vertical Scroll with Reveal Animations */}
      <div className="relative z-20 mx-auto w-full max-w-[1400px] space-y-12 px-6 lg:hidden">
        {BRAND_PORTFOLIO.map((brand, idx) => (
          <Reveal key={brand.slug} delay={idx * 0.05}>
            <article className="border-b border-[#E7E6E0] pb-10 last:border-b-0">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3ED]">
                <Image
                  src={brand.image}
                  alt={`${brand.name} abstract editorial placeholder`}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <span className="absolute top-4 left-4 bg-[#F5F3ED]/95 px-3 py-1 text-[10px] font-medium tracking-[0.2em] text-[#181A1C] uppercase">
                  {brand.index}
                </span>
              </div>
              <h3 className="mt-5 font-editorial text-4xl font-normal text-[#181A1C]">
                {brand.name}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#181A1C]/65">
                {brand.note}
              </p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
