"use client";

import React, { useRef } from "react";
import { animate, onScroll, splitText, stagger, utils } from "animejs";
import { useMotion } from "@/lib/motion";

/**
 * Display headline whose lines rise from behind a mask. Pass `staged` when the
 * section's own timeline moves the lines (`[data-line]`).
 */
export function Lines({
  lines,
  as: Tag = "h2",
  className = "",
  staged = false,
}: {
  lines: React.ReactNode[];
  as?: "h1" | "h2" | "p";
  className?: string;
  staged?: boolean;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  useMotion(ref, ({ root, $ }) => {
    if (staged) return;
    animate($("[data-line]"), {
      y: { from: "118%", to: "0%" },
      duration: 1150,
      delay: stagger(110),
      ease: "out(4)",
      autoplay: onScroll({ target: root, enter: "88% start", sync: "play none" }),
      // A line at rest is plain text again, and costs nothing while scrolling.
      onComplete: utils.cleanInlineStyles,
    });
  });
  return (
    <Tag ref={ref as React.RefObject<HTMLHeadingElement>} data-clear className={`w-fit ${className}`}>
      {lines.map((line, i) => (
        <span key={i} className="line-mask">
          <span data-line className="block">
            {line}{" "}
          </span>
        </span>
      ))}
    </Tag>
  );
}

const CLOSED = {
  up: "inset(100% 0% 0% 0% round 20px)",
  down: "inset(0% 0% 100% 0% round 20px)",
  left: "inset(0% 0% 0% 100% round 20px)",
  right: "inset(0% 100% 0% 0% round 20px)",
} as const;

/**
 * Photograph in a plain frame, in its own colours. The frame opens in one
 * direction while the picture settles inside it, then it drifts a little with
 * the page.
 */
export function Photo({
  children,
  className = "",
  opens = "up",
}: {
  children: React.ReactNode;
  className?: string;
  opens?: keyof typeof CLOSED;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref, ({ root, $ }) => {
    animate($("[data-frame]"), {
      clipPath: { from: CLOSED[opens], to: "inset(0% 0% 0% 0% round 20px)" },
      duration: 1400,
      ease: "inOut(4)",
      autoplay: onScroll({ target: root, enter: "86% start", sync: "play none" }),
    });
    animate($("[data-inner]"), {
      scale: { from: 1.22, to: 1 },
      duration: 2000,
      ease: "out(4)",
      autoplay: onScroll({ target: root, enter: "86% start", sync: "play none" }),
    });
  });
  return (
    <div ref={ref} className={`relative ${className}`}>
      <div data-frame className="photo absolute inset-0">
        <div className="photo-drift absolute inset-x-0 -inset-y-[6%]">
          <div data-inner className="absolute inset-0">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A statement that lights up word by word as it is scrolled through. */
export function Reading({
  children,
  className = "",
}: {
  children: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  useMotion(ref, ({ root }) => {
    const { words } = splitText(root, { words: true });
    animate(words, {
      opacity: { from: 0.4, to: 1 },
      duration: 300,
      delay: stagger(100),
      ease: "linear",
      // Finished well before it reaches the middle, where it is read.
      autoplay: onScroll({ target: root, enter: "96% start", leave: "80% end", sync: true }),
    });
  });
  return (
    <p ref={ref} data-clear className={className}>
      {children}
    </p>
  );
}
