"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { COMPANY } from "@/data/company";

gsap.registerPlugin(ScrollTrigger);

export function BrandStorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      // Interaction A: Introduction headline reveals from behind a clipping mask
      gsap.from(".intro-line-inner", {
        yPercent: 115,
        duration: 1,
        stagger: 0.14,
        ease: "power4.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 75%",
          once: true,
        },
      });

      // Scroll-linked subtle image parallax
      if (imageRef.current) {
        gsap.fromTo(
          imageRef.current,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="introduction"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#F5F3ED] py-16 text-[#181A1C] sm:py-24 lg:py-36"
    >
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        {/* Oversized Editorial Statement */}
        <div className="border-b border-[#E7E6E0] pb-16 lg:pb-24">
          <p className="mb-8 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
            01 — Introduction
          </p>
          <h2 className="font-primary max-w-5xl text-[clamp(1.75rem,5vw,4.5rem)] leading-[1.06] font-light tracking-[-0.025em]">
            <span className="block overflow-hidden">
              <span className="intro-line-inner block">
                Healthcare is not just a business.
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="intro-line-inner block font-editorial italic font-normal text-[#192B45]">
                It is a responsibility.
              </span>
            </span>
          </h2>
        </div>

        {/* Split Editorial Layout */}
        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-16">
          <div className="min-w-0 lg:col-span-5 space-y-6 sm:space-y-8">
            <p className="text-lg leading-relaxed text-[#181A1C]/85 sm:text-xl">
              {COMPANY.description}
            </p>
            <p className="text-sm leading-relaxed text-[#181A1C]/65 sm:text-base">
              Focused on pharmaceutical marketing, direct stockist and CFA
              fulfilment, regional wholesale distribution, and third-party
              formulations, we serve corporate hospitals, clinics, chain
              pharmacies, stockists, and healthcare professionals across Tamil
              Nadu.
            </p>
            <div className="pt-2">
              <Link
                href="/about"
                className="editorial-link text-xs font-semibold tracking-[0.18em] text-[#192B45] uppercase"
              >
                <span>About KALAR PHARMA</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="min-w-0 lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#E7E6E0]">
              <div ref={imageRef} className="relative h-[112%] w-full -top-[6%]">
                <Image
                  src="/images/intro-vials.jpg"
                  alt="Precision laboratory glass vials in soft natural light"
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
