"use client";

import React, { useRef, useState } from "react";
import { animate, onScroll, stagger } from "animejs";
import Link from "next/link";
import { Lines, Reading } from "@/components/ui/TextReveal";
import { Ambient } from "@/components/ambient/Ambient";
import { useMotion } from "@/lib/motion";
import {
  IndiaLocator,
  TamilNaduMap,
  TN_NODES,
  type TnNode,
} from "@/components/home/TamilNaduMap";

export function DistributionSection({ page = false }: { page?: boolean }) {
  const [selected, setSelected] = useState<TnNode>(TN_NODES[0]);
  const list = useRef<HTMLUListElement>(null);

  useMotion(list, ({ root, $ }) => {
    animate($("[data-place]"), {
      id: "Locations arrive",
      opacity: { from: 0, to: 1 },
      x: { from: -28, to: 0 },
      duration: 900,
      delay: stagger(110),
      ease: "out(4)",
      autoplay: onScroll({ target: root, enter: "84% start", sync: "play none" }),
    });
  });

  return (
    <section
      data-nav="/distribution"
      data-dna-scene="distribution"
      className="ground-cool relative py-16 lg:pt-[22vh] lg:pb-[12vh]"
    >
      <Ambient scene="survey" top="cross" bottom="soft" />
      {!page && (
        <div className="wrap above mb-10 lg:mb-[6vh]">
          <Lines
            className="t-display text-midnight"
            lines={[
              "From regional reach",
              <span key="b" className="t-serif italic">
                to wider possibilities.
              </span>,
            ]}
          />
        </div>
      )}
      <div className="wrap above grid gap-10 lg:grid-cols-12 lg:gap-0">
        <div className="lg:col-span-4">
          <Reading className="t-lead max-w-[30rem]">
            {`Our initial operating market is Tamil Nadu, India, connecting
            corporate hospitals, clinics, chain pharmacies, and stockists
            through disciplined direct stockist, CFA fulfilment, and regional
            wholesale channels.`}
          </Reading>

          <ul ref={list} data-clear aria-label="Distribution locations" className="mt-10 max-w-[30rem]">
            {TN_NODES.map((node) => {
              const on = node.id === selected.id;
              return (
                <li key={node.id} data-place>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setSelected(node)}
                    onPointerEnter={(e) =>
                      e.pointerType === "mouse" && setSelected(node)
                    }
                    className="group flex min-h-13 w-full flex-wrap items-baseline gap-x-4 py-2 text-left"
                  >
                    <span
                      className={`t-serif text-3xl transition-colors duration-300 ${
                        on ? "text-cobalt" : "text-midnight group-hover:text-cobalt"
                      }`}
                    >
                      {node.label}
                    </span>
                    <span
                      className={`text-base text-ink/80 transition-opacity duration-300 ${
                        on ? "opacity-100" : "lg:opacity-0"
                      }`}
                    >
                      {node.role}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div data-clear className="relative max-lg:order-first lg:col-span-6 lg:col-start-6 lg:-mt-[10vh]">
          <TamilNaduMap
            selectedId={selected.id}
            onSelect={setSelected}
            className="block h-auto w-full overflow-visible"
          />
          <IndiaLocator className="pointer-events-none absolute bottom-0 left-0 h-24 w-auto sm:h-40 lg:-left-[3vw]" />
        </div>
      </div>

      {!page && (
        <div className="wrap above mt-12 lg:mt-10">
          <p className="t-body max-w-[30rem] text-ink/75">
            Our long-term direction is to expand into dermatology and broader
            national distribution.
          </p>
          <Link href="/distribution" className="link mt-3 text-midnight">
            Distribution strategy
          </Link>
        </div>
      )}
    </section>
  );
}
