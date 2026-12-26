"use client";

import React, { useRef } from "react";
import { createTimeline, onScroll, splitText, stagger } from "animejs";
import Link from "next/link";
import { COMPANY } from "@/data/company";
import { Lines } from "@/components/ui/TextReveal";
import { useMotion } from "@/lib/motion";

/** Closing composition. The molecule comes to rest under it like a horizon. */
export function ContactCtaSection() {
  const ref = useRef<HTMLElement>(null);

  useMotion(ref, ({ $ }) => {
    const [first, second] = $("[data-line]").map((line) => splitText(line, { words: true }).words);
    const [invitation] = $("[data-invitation]");
    const closing = createTimeline({
      id: "Contact reveal",
      autoplay: onScroll({ target: $("h2")[0], enter: "82% start", sync: "play none" }),
    });
    closing.add(first, {
      id: "First line rises",
      y: { from: "118%", to: "0%" },
      duration: 1200,
      delay: stagger(85),
      ease: "out(4)",
    }, 0);
    closing.add(second, {
      id: "Second line rises",
      y: { from: "118%", to: "0%" },
      duration: 1300,
      delay: stagger(110),
      ease: "out(4)",
    }, 420);
    closing.add(invitation, {
      id: "Invitation",
      opacity: { from: 0, to: 1 },
      duration: 900,
      ease: "out(2)",
    }, 900);
    closing.add($("[data-action]"), {
      id: "Contact actions",
      opacity: { from: 0, to: 1 },
      x: { from: -22, to: 0 },
      duration: 900,
      delay: stagger(110),
      ease: "out(4)",
    }, 1050);
    closing.init();
  });

  return (
    <section
      ref={ref}
      data-nav="/contact"
      data-dna-scene="contact"
      className="relative flex flex-col pt-10 pb-24 lg:min-h-[106svh] lg:pt-[24vh] lg:pb-0"
    >
      <div className="wrap above">
        <Lines
          staged
          className="t-display"
          lines={[
            "Better access starts with",
            <span key="b" className="t-serif italic">
              better connections.
            </span>,
          ]}
        />
        <div className="mt-8 flex flex-col gap-8 lg:mt-10 lg:flex-row lg:items-center lg:gap-14">
          <p data-invitation data-clear className="t-lead max-w-[30rem] text-ivory/85">
            Let&apos;s explore how KALAR PHARMA can support your pharmaceutical
            business requirements.
          </p>
          <div data-clear className="flex flex-wrap items-center gap-3">
            <Link data-action href="/contact" className="btn btn-ivory">
              Start a conversation
            </Link>
            <a data-action href={COMPANY.contact.phoneHref} className="btn btn-outline">
              Call {COMPANY.contact.phone}
            </a>
          </div>
        </div>
      </div>
      <div data-dna-scene="rest" className="mt-auto h-px" aria-hidden="true" />
    </section>
  );
}
