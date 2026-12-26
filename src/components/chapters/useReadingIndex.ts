import { useEffect, useState, type RefObject } from "react";

/**
 * Which `[data-step]` inside `ref` is crossing the middle of the screen. This is
 * position, not motion, so it also works with reduced motion.
 */
export function useReadingIndex(ref: RefObject<HTMLElement | null>) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const steps = [...(ref.current?.querySelectorAll<HTMLElement>("[data-step]") ?? [])];
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(steps.indexOf(entry.target as HTMLElement));
        }),
      { rootMargin: "-50% 0px -50% 0px" }
    );
    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, [ref]);
  return active;
}
