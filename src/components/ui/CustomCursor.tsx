"use client";

import React, { useEffect, useRef } from "react";
import { REDUCED_MOTION, useMediaQuery } from "@/lib/useMediaQuery";

export function CustomCursor() {
  const containerRef = useRef<HTMLDivElement>(null);
  const dotWrapRef = useRef<HTMLDivElement>(null);
  const dotInnerRef = useRef<HTMLDivElement>(null);
  const finePointer = useMediaQuery("(pointer: fine)");
  const reduced = useMediaQuery(REDUCED_MOTION);
  const enabled = finePointer && !reduced;

  useEffect(() => {
    if (!enabled) return;

    document.documentElement.classList.add("has-custom-cursor");

    let hasMoved = false;

    const onMouseMove = (e: MouseEvent) => {
      if (!hasMoved) {
        hasMoved = true;
        if (containerRef.current) {
          containerRef.current.style.opacity = "1";
        }
      }

      if (dotWrapRef.current) {
        dotWrapRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }

      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest(
          'a, button, input, textarea, select, [role="button"], [data-cursor="interactive"]'
        )
      );

      // Form fields keep the native text caret and arrow.
      const field = Boolean(target?.closest("input, textarea, select"));

      if (dotInnerRef.current) {
        dotInnerRef.current.style.visibility = field ? "hidden" : "visible";
        dotInnerRef.current.style.transform = interactive
          ? "translate(-50%, -50%) scale(2)"
          : "translate(-50%, -50%) scale(1)";
        dotInnerRef.current.style.opacity = interactive ? "0.7" : "1";
      }
    };

    const onMouseLeave = () => {
      hasMoved = false;
      if (containerRef.current) {
        containerRef.current.style.opacity = "0";
      }
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMouseMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      ref={containerRef}
      style={{ opacity: 0 }}
      className="pointer-events-none fixed inset-0 z-[9999] mix-blend-difference transition-opacity duration-200"
      aria-hidden="true"
    >
      <div
        ref={dotWrapRef}
        className="fixed top-0 left-0 will-change-transform"
      >
        <div
          ref={dotInnerRef}
          style={{ transform: "translate(-50%, -50%) scale(1)" }}
          className="h-2 w-2 rounded-full bg-white transition-[transform,opacity] duration-150 ease-out"
        />
      </div>
    </div>
  );
}
