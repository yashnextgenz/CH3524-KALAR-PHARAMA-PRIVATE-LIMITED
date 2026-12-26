"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";
import { createTimer } from "animejs";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

export function smoothScrollTo(target: string | number) {
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (window.__lenis && !prefersReduced) {
    window.__lenis.scrollTo(target, { duration: 1.25 });
    return;
  }

  if (typeof target === "number") {
    window.scrollTo({
      top: target,
      behavior: prefersReduced ? "auto" : "smooth",
    });
    return;
  }

  const el = document.querySelector(target);
  if (el) {
    el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth" });
  }
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    // Use native momentum scrolling on touch/mobile devices for snappy UX
    if (prefersReduced || !isFinePointer) {
      return;
    }

    const lenis = new Lenis({
      // The one inertia of the whole page. The camera has none of its own: page
      // and molecule gather speed, glide and settle as a single thing.
      lerp: 0.075,
      wheelMultiplier: 1.05,
    });
    window.__lenis = lenis;

    // Driven by the Anime.js engine, ahead of everything that reads the scroll.
    const clock = createTimer({
      priority: 0,
      onUpdate: () => lenis.raf(performance.now()),
    });

    return () => {
      clock.cancel();
      delete window.__lenis;
      lenis.destroy();
    };
  }, []);

  return children;
}
