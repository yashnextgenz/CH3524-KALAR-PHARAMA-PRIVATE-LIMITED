"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COMPANY } from "@/data/company";

gsap.registerPlugin(ScrollTrigger);

export function MissionVisionSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".mv-reveal", {
        y: 36,
        opacity: 0,
        duration: 1,
        stagger: 0.16,
        ease: "power3.out",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 72%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="bg-[#192B45] py-20 text-[#F5F3ED] sm:py-28 lg:py-44"
    >
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-20 lg:grid-cols-2 lg:gap-24">
          {/* Mission */}
          <div className="mv-reveal space-y-6">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#A4B2A0] uppercase">
              Mission
            </p>
            <h2 className="font-editorial text-4xl leading-[1.12] font-normal text-[#F5F3ED] sm:text-5xl">
              {COMPANY.missionShort}
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#F5F3ED]/70 sm:text-base">
              {COMPANY.mission}
            </p>
          </div>

          {/* Vision */}
          <div className="mv-reveal space-y-6 border-t border-white/15 pt-14 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16">
            <p className="text-[11px] font-medium tracking-[0.22em] text-[#A4B2A0] uppercase">
              Vision
            </p>
            <h2 className="font-editorial text-4xl leading-[1.12] font-normal text-[#F5F3ED] sm:text-5xl">
              {COMPANY.visionShort}
            </h2>
            <p className="max-w-lg text-sm leading-relaxed text-[#F5F3ED]/70 sm:text-base">
              {COMPANY.vision}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
