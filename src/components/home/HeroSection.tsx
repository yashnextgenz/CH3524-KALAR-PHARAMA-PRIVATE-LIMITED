"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown } from "lucide-react";
import { smoothScrollTo } from "@/components/ui/SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Initial entrance: line-mask & clip-path reveal
      gsap.from(".hero-line-inner", {
        yPercent: 110,
        duration: 1.05,
        stagger: 0.12,
        ease: "power4.out",
      });

      gsap.from(".hero-fade", {
        opacity: 0,
        y: 18,
        duration: 0.9,
        delay: 0.35,
        stagger: 0.1,
        ease: "power3.out",
      });

      if (imageWrapRef.current) {
        gsap.fromTo(
          imageWrapRef.current,
          { clipPath: "inset(8% 8% 8% 8%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.35,
            ease: "power3.inOut",
          }
        );

        // Interaction A: Scroll-linked image scale & subtle parallax
        gsap.to(imageWrapRef.current, {
          scale: 1.08,
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }

      // Interaction A: Hero typography gradually moves out of focus on scroll
      if (textRef.current) {
        gsap.to(textRef.current, {
          y: -48,
          opacity: 0.12,
          filter: "blur(6px)",
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[90svh] w-full items-end overflow-hidden bg-[#181A1C] pt-28 pb-12 text-[#F5F3ED] lg:min-h-screen lg:pb-20"
    >
      {/* Full-screen Editorial Photography with Clip-Path Reveal */}
      <div
        ref={imageWrapRef}
        className="pointer-events-none absolute inset-0 z-0"
      >
        <Image
          src="/images/hero-lab.jpg"
          alt="Contemporary pharmaceutical laboratory glassware in natural daylight"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-55"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#181A1C] via-[#181A1C]/45 to-[#181A1C]/35"
          aria-hidden="true"
        />
      </div>

      {/* Mobile Readability Scrim (sits between z-10 DNA and z-20 text on small screens) */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[15] h-[62%] bg-gradient-to-t from-[#181A1C] via-[#181A1C]/85 to-transparent lg:hidden"
        aria-hidden="true"
      />

      {/* Editorial Composition */}
      <div
        ref={textRef}
        className="relative z-20 mx-auto w-full max-w-[1400px] px-6 lg:mix-blend-difference lg:px-12"
      >
        <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
          {/* Oversized Typographic Composition */}
          <div className="min-w-0 lg:col-span-8">
            <p className="hero-fade mb-6 text-[11px] font-medium tracking-[0.24em] text-[#F5F3ED]/75 uppercase">
              KALAR PHARMA PRIVATE LIMITED
            </p>

            <h1 className="font-primary text-[clamp(1.75rem,6.8vw,6.25rem)] leading-[0.98] font-light tracking-[-0.03em] text-[#F5F3ED]">
              <span className="block overflow-hidden">
                <span className="hero-line-inner block">BETTER HEALTHCARE.</span>
              </span>
              <span className="block overflow-hidden">
                <span className="hero-line-inner block font-editorial italic font-normal text-[#F5F3ED]/95">
                  BUILT ON TRUST.
                </span>
              </span>
            </h1>
          </div>

          {/* Right Supporting Copy & Discreet Scroll Cue */}
          <div className="min-w-0 lg:col-span-4 space-y-8 lg:pb-2">
            <p className="hero-fade max-w-sm text-sm font-medium leading-relaxed text-[#F5F3ED] sm:text-base">
              KALAR PHARMA connects quality-focused pharmaceutical solutions
              with the healthcare professionals and communities that depend on
              them.
            </p>

            <div className="hero-fade flex flex-wrap items-center gap-3 pt-1 lg:hidden">
              <Link
                href="/products"
                className="inline-flex min-h-[42px] items-center bg-[#F5F3ED] px-5 text-[11px] font-semibold tracking-[0.16em] text-[#181A1C] uppercase"
              >
                Explore Brands
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-[42px] items-center border border-white/30 px-5 text-[11px] font-semibold tracking-[0.16em] text-[#F5F3ED] uppercase"
              >
                Contact Us
              </Link>
            </div>

            <div className="hero-fade flex items-center justify-between border-t border-white/15 pt-5">
              <button
                type="button"
                onClick={() => smoothScrollTo("#introduction")}
                className="editorial-link text-[11px] font-medium tracking-[0.2em] text-[#F5F3ED]/80 uppercase hover:text-[#F5F3ED]"
              >
                <span>Scroll to explore</span>
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <span className="text-[11px] tracking-[0.18em] text-[#F5F3ED]/50 uppercase">
                Tamil Nadu, India
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
