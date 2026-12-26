"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { animate, onScroll } from "animejs";
import { Ambient } from "@/components/ambient/Ambient";
import { Lines } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

/** Ends an inner page: the next one to read, and a way to get in touch. */
export function NextChapter({ href, title }: { href: string; title: string }) {
  const ref = useRef<HTMLElement>(null);
  useMotion(ref, ({ root, $ }) => {
    animate($("[data-rule]"), {
      scaleX: { from: 0, to: 1 },
      duration: 1300,
      ease: "inOut(3)",
      autoplay: onScroll({ target: root, enter: "84% start", sync: "play none" }),
    });
  });
  return (
    <section ref={ref} data-night className="on-dark ground-night relative text-ivory">
      <Ambient scene="evening" bottom="soft" />
      <div className="wrap above pt-20 pb-20 lg:pt-32 lg:pb-28">
        <Link href={href} className="group flex items-end justify-between gap-6">
          <span>
            <span className="t-body block text-ivory/75">Continue to</span>
            <Lines as="p" className="t-display t-serif mt-2" lines={[title]} />
          </span>
          <ArrowRight
            className="mb-3 h-10 w-10 shrink-0 stroke-1 transition-transform duration-500 ease-(--ease) group-hover:translate-x-3 lg:h-16 lg:w-16"
            aria-hidden="true"
          />
        </Link>
        <span data-rule className="mt-8 block h-px origin-left bg-ivory/30" aria-hidden="true" />
        <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="t-body max-w-[32rem] text-ivory/85">
            Let&apos;s explore how KALAR PHARMA can support your pharmaceutical
            business requirements.
          </p>
          <Link href="/contact" className="btn btn-outline shrink-0">
            Start a conversation
          </Link>
        </div>
      </div>
    </section>
  );
}
