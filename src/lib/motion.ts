"use client";

import { useEffect, useRef, type DependencyList, type RefObject } from "react";
import { createScope, cubicBezier, utils, animate } from "animejs";
import { REDUCED_MOTION } from "@/lib/useMediaQuery";

/**
 * The motion system. Four kinds of movement, each with its own pace:
 *
 *   Cinematic    1200 to 2800 ms   the camera, large pictures, section openings
 *   Editorial     700 to 1200 ms   headlines, copy, numbers (stagger 40 to 120)
 *   Interaction   200 to  500 ms   hover, menu, selection
 *   Scientific    900 to 1600 ms   lines that draw, then marks that appear
 *
 * Things arrive on `out(4)`: quick to start, long to settle. Things that change
 * places use `inOut(3)`. Anything tied to the scroll is linear, because the
 * scroll already has its own glide. Values are written in each call, not here,
 * so the Anime.js editor can find and change them.
 */

/** Development only: `?motion` in the address opens the Anime.js editor. */
const editor =
  process.env.NODE_ENV !== "production" &&
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("motion")
    ? import("@animatorkit/editor")
    : null;

/** The editor only lists what is created after it has loaded. */
export function whenReady(run: () => void) {
  let live = true;
  if (editor) editor.then(() => live && run());
  else run();
  return () => {
    live = false;
  };
}

export interface MotionContext {
  root: HTMLElement;
  /** From 1024 px, where the pinned compositions are. */
  wide: boolean;
  $: <T extends Element = HTMLElement>(selector: string) => T[];
}

/** Calls back once, when the element is within a screen of being seen. */
function whenNear(el: Element, run: () => void) {
  const watch = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      watch.disconnect();
      run();
    },
    { rootMargin: "100% 0px" }
  );
  watch.observe(el);
  return () => watch.disconnect();
}

/**
 * Runs `setup` in a scope of its own and undoes everything it made on unmount or
 * when the layout changes. With reduced motion it never runs: the markup itself
 * is the finished state.
 *
 * It waits until the element is a screen away. Nothing further down the page is
 * split, measured or held in a starting state before it is needed.
 */
export function useMotion(
  ref: RefObject<HTMLElement | null>,
  setup: (context: MotionContext) => void | (() => void),
  deps: DependencyList = []
) {
  const near = useRef(false);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let scope: ReturnType<typeof createScope> | undefined;
    let cancel = () => {};
    const start = () => {
      near.current = true;
      cancel = whenReady(() => {
        scope = createScope({
          root,
          mediaQueries: { wide: "(min-width: 1024px)", still: REDUCED_MOTION },
        }).add((self) => {
          if (!self || self.matches.still) return;
          return setup({
            root,
            wide: Boolean(self.matches.wide),
            $: (selector) => [...root.querySelectorAll(selector)] as never[],
          });
        });
      });
    };
    const unwatch = near.current ? start() : whenNear(root, start);
    return () => {
      unwatch?.();
      cancel();
      scope?.revert();
    };
    // The setup is a description; it is read again only when `deps` change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export const prefersStill = () => window.matchMedia(REDUCED_MOTION).matches;

const WIPE = cubicBezier(0.76, 0, 0.18, 1);
const OPEN = "inset(0% 0% 0% 0% round 20px)";
const ABOVE = "inset(0% 0% 100% 0% round 20px)";
const BELOW = "inset(100% 0% 0% 0% round 20px)";

/**
 * One picture hands over to the next: the edge travels up when reading on and
 * down when going back. `layers` share one frame; the others stay closed.
 */
export function wipe(layers: HTMLElement[], from: number, to: number) {
  const still = prefersStill();
  const onward = to >= from;
  layers.forEach((layer, i) => {
    const shown = i === to;
    const rest = shown ? OPEN : i < to ? ABOVE : BELOW;
    layer.style.zIndex = shown ? "2" : "1";
    layer.toggleAttribute("inert", !shown);
    if (still || from === to || (!shown && i !== from)) {
      utils.set(layer, { clipPath: rest });
      return;
    }
    if (shown) utils.set(layer, { clipPath: onward ? BELOW : ABOVE });
    animate(layer, { clipPath: rest, duration: 950, ease: WIPE });
    const inner = layer.querySelector("[data-inner]");
    if (inner && shown) animate(inner, { scale: { from: 1.18, to: 1 }, duration: 1500, ease: "out(4)" });
  });
}
