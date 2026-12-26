import { useEffect, useRef, type RefObject } from "react";
import { createTimeline, onScroll, utils, type Timeline } from "animejs";
import { useMotion } from "@/lib/motion";

/** Each mark carries its own cue, in seconds, as `--d`. */
const cue = (fallback: number) => (el: unknown) =>
  (parseFloat((el as SVGElement).style.getPropertyValue("--d")) || fallback) * 1000;

/**
 * Draws a scientific diagram: strokes first, then the marks and labels that
 * depend on them. `on` hands the cue to a pinned scene; without it the diagram
 * draws when it is scrolled into view.
 */
export function useDiagram(ref: RefObject<HTMLElement | null>, on?: boolean) {
  const drawing = useRef<Timeline | null>(null);
  const cued = on !== undefined;
  const wanted = useRef(on);

  useMotion(ref, ({ root, $ }) => {
    const tl = createTimeline({
      autoplay: cued ? false : onScroll({ target: root, enter: "72% start", sync: "play none" }),
      // The finished drawing is the plain markup, and costs nothing to keep.
      onComplete: utils.cleanInlineStyles,
    });
    const lines = $(".draw");
    const marks = $(".pop");
    const parts = $(".slide");
    if (lines.length)
      tl.add(lines, { strokeDashoffset: { from: 1.002, to: 0 }, duration: 1500, delay: cue(0), ease: "out(4)" }, 0);
    if (marks.length)
      tl.add(marks, { opacity: { from: 0, to: 1 }, duration: 650, delay: cue(0.5), ease: "out(2)" }, 0);
    parts.forEach((part) =>
      tl.add(part, { y: { from: part.style.getPropertyValue("--from"), to: "0px" }, duration: 1400, ease: "out(4)" }, 0)
    );
    tl.init();
    drawing.current = tl;
    // Its turn may have come before it was near enough to be prepared.
    if (wanted.current) tl.restart();
    return () => {
      drawing.current = null;
    };
  }, [cued]);

  useEffect(() => {
    wanted.current = on;
    if (on) drawing.current?.restart();
  }, [on]);
}
