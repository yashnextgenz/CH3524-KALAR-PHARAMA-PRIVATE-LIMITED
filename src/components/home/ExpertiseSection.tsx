"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { BUSINESS_SEGMENTS } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";

gsap.registerPlugin(ScrollTrigger);

export function ExpertiseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const steps = gsap.utils.toArray<HTMLElement>(".capability-step");
      steps.forEach((step, idx) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveIndex(idx),
          onEnterBack: () => setActiveIndex(idx),
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-t border-[#E7E6E0] bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:py-36"
    >
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        {/* Section Header */}
        <div className="mb-16 flex flex-col justify-between gap-6 border-b border-[#E7E6E0] pb-12 lg:mb-24 lg:flex-row lg:items-end">
          <div>
            <p className="mb-4 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
              02 — Business Capabilities
            </p>
            <h2 className="font-primary max-w-3xl text-4xl leading-[1.06] font-light tracking-[-0.025em] sm:text-5xl lg:text-6xl">
              Connecting the{" "}
              <span className="font-editorial italic font-normal text-[#192B45]">
                pharmaceutical
              </span>{" "}
              ecosystem.
            </h2>
          </div>

          <Link
            href="/our-business"
            className="editorial-link text-xs font-semibold tracking-[0.18em] text-[#181A1C] uppercase"
          >
            <span>Explore Capabilities</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Desktop: Interaction C — Pinned Storytelling */}
        <div className="hidden lg:grid lg:grid-cols-12 lg:gap-16">
          {/* Left Scrollable Capability Blocks */}
          <div className="lg:col-span-6 divide-y divide-[#E7E6E0]">
            {BUSINESS_SEGMENTS.map((seg, idx) => {
              const isActive = activeIndex === idx;
              return (
                <div
                  key={seg.number}
                  onMouseEnter={() => setActiveIndex(idx)}
                  className={`capability-step py-16 transition-opacity duration-500 ${
                    isActive ? "opacity-100" : "opacity-40"
                  }`}
                >
                  <span className="font-editorial text-5xl italic text-[#3158A5]">
                    {seg.number}
                  </span>
                  <h3 className="mt-4 font-primary text-3xl font-normal tracking-tight text-[#181A1C]">
                    {seg.title}
                  </h3>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-[#181A1C]/75">
                    {seg.summary}
                  </p>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#181A1C]/55">
                    {seg.detail}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Right Sticky Editorial Photograph Frame */}
          <div className="lg:col-span-6">
            <div className="sticky top-28 aspect-[4/5] w-full overflow-hidden bg-[#F5F3ED]">
              {BUSINESS_SEGMENTS.map((seg, idx) => (
                <div
                  key={seg.number}
                  className={`absolute inset-0 transition-all duration-700 ease-out ${
                    activeIndex === idx
                      ? "opacity-100 scale-100"
                      : "opacity-0 scale-105 pointer-events-none"
                  }`}
                >
                  <Image
                    src={seg.image}
                    alt={seg.imageAlt}
                    fill
                    sizes="48vw"
                    className="object-cover"
                  />
                  <div className="absolute right-6 bottom-6 left-6 flex items-center justify-between border-t border-white/25 pt-4 text-xs tracking-[0.18em] text-white uppercase">
                    <span>{seg.number}</span>
                    <span>{seg.title}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Mobile & Tablet: Clean Alternating Editorial Blocks with Reveal Animations */}
        <div className="space-y-16 lg:hidden">
          {BUSINESS_SEGMENTS.map((seg, idx) => (
            <Reveal key={seg.number} delay={idx * 0.05}>
              <div className="border-b border-[#E7E6E0] pb-12 last:border-b-0">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3ED]">
                  <Image
                    src={seg.image}
                    alt={seg.imageAlt}
                    fill
                    sizes="100vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-6 space-y-3">
                  <span className="font-editorial text-3xl italic text-[#3158A5]">
                    {seg.number}
                  </span>
                  <h3 className="font-primary text-2xl font-normal text-[#181A1C]">
                    {seg.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#181A1C]/75">
                    {seg.summary}
                  </p>
                  <p className="text-sm leading-relaxed text-[#181A1C]/55">
                    {seg.detail}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
