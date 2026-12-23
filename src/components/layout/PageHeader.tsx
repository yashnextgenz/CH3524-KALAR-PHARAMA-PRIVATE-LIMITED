"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { Reveal } from "@/components/ui/TextReveal";

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  imageAlt?: string;
}

export function PageHeader({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "KALAR PHARMA editorial visual",
}: PageHeaderProps) {
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !headerRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".ph-line", {
        yPercent: 105,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, headerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={headerRef}
      className="relative overflow-hidden border-b border-[#E7E6E0] bg-[#181A1C] pt-32 pb-16 text-[#F5F3ED] sm:pt-36 sm:pb-20 lg:pt-44 lg:pb-24"
    >
      {image && (
        <div className="pointer-events-none absolute inset-0 z-0">
          <Image
            src={image}
            alt={imageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-35"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-[#181A1C] via-[#181A1C]/70 to-[#181A1C]/50"
            aria-hidden="true"
          />
        </div>
      )}

      <div className="relative z-10 mx-auto max-w-[1400px] px-6 lg:px-12">
        <Reveal>
          <p className="mb-5 text-[11px] font-medium tracking-[0.22em] text-[#A4B2A0] uppercase sm:mb-6">
            {eyebrow}
          </p>
        </Reveal>
        <div className="overflow-hidden">
          <h1 className="ph-line font-primary max-w-4xl text-[clamp(2rem,5vw,4.25rem)] leading-[1.06] font-light tracking-[-0.025em] text-[#F5F3ED]">
            {title}
          </h1>
        </div>
        <Reveal delay={0.14}>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#F5F3ED]/75 sm:mt-8 sm:text-lg">
            {description}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
