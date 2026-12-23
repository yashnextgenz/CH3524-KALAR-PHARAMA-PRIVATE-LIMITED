"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THERAPEUTIC_CATEGORIES } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";

export function TherapeuticSection() {
  return (
    <section className="border-t border-[#E7E6E0] bg-[#F5F3ED] py-16 text-[#181A1C] sm:py-24 lg:py-36">
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="mb-16 flex flex-col justify-between gap-6 border-b border-[#E7E6E0] pb-12 lg:mb-20 lg:flex-row lg:items-end">
          <div>
            <p className="mb-4 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
              03 — Therapeutic Portfolio
            </p>
            <h2 className="font-primary max-w-3xl text-4xl leading-[1.06] font-light tracking-[-0.025em] sm:text-5xl lg:text-6xl">
              Focused on essential{" "}
              <span className="font-editorial italic font-normal text-[#192B45]">
                therapeutic
              </span>{" "}
              segments.
            </h2>
          </div>

          <Link
            href="/products"
            className="editorial-link text-xs font-semibold tracking-[0.18em] text-[#181A1C] uppercase"
          >
            <span>View Portfolio</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Asymmetrical Editorial Grid */}
        <div className="grid grid-cols-1 gap-x-10 gap-y-16 md:grid-cols-12">
          {THERAPEUTIC_CATEGORIES.map((cat, idx) => {
            // Alternating asymmetrical column spans for editorial rhythm
            const spanClass =
              idx === 0
                ? "md:col-span-7"
                : idx === 1
                ? "md:col-span-5 md:mt-16"
                : idx === 2
                ? "md:col-span-5"
                : "md:col-span-7 md:-mt-8";

            const aspectClass =
              idx === 0 || idx === 3 ? "aspect-[16/10]" : "aspect-[4/5]";

            return (
              <Reveal key={cat.id} delay={idx * 0.08} className={spanClass}>
                <Link href="/products" className="group block">
                  <div
                    className={`relative w-full overflow-hidden bg-[#E7E6E0] ${aspectClass}`}
                  >
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-5 flex items-baseline justify-between border-b border-[#E7E6E0] pb-4">
                    <div>
                      <span className="mr-3 font-editorial text-lg italic text-[#3158A5]">
                        {cat.code}
                      </span>
                      <h3 className="inline font-primary text-2xl font-normal text-[#181A1C]">
                        {cat.title}
                      </h3>
                    </div>
                    <span className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                      {cat.subtitle}
                    </span>
                  </div>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-[#181A1C]/65">
                    {cat.description}
                  </p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
