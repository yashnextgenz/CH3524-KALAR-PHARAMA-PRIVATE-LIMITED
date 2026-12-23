"use client";

import React, { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const DnaHelixScene = dynamic(
  () => import("@/components/three/DnaHelixScene"),
  { ssr: false }
);

export function LandingDnaWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || !wrapperRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: wrapperRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={wrapperRef} className="relative w-full overflow-x-clip">
      {/* Continuous Fixed 3D DNA across Mobile, Tablet, and Desktop */}
      <div
        className="pointer-events-none fixed top-[76px] right-0 bottom-0 left-0 z-10 h-[calc(100svh-76px)] w-full overflow-hidden opacity-85 md:opacity-100"
        aria-hidden="true"
      >
        <DnaHelixScene scrollProgressRef={scrollProgressRef} />
      </div>

      {children}
    </div>
  );
}
