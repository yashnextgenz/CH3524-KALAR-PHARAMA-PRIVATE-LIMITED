"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/TextReveal";

export function ContactCtaSection() {
  return (
    <section className="border-t border-[#E7E6E0] bg-[#F5F3ED] py-20 text-[#181A1C] sm:py-28 lg:py-44">
      <div className="relative z-20 mx-auto max-w-[1400px] px-6 lg:px-12">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal>
              <p className="mb-6 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
                Connect
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="font-primary text-4xl leading-[1.06] font-light tracking-[-0.025em] sm:text-6xl lg:text-[4.25rem]">
                Better access starts with{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  better connections.
                </span>
              </h2>
            </Reveal>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <Reveal delay={0.14}>
              <p className="text-base leading-relaxed text-[#181A1C]/70">
                Let&apos;s explore how KALAR PHARMA can support your
                pharmaceutical business requirements.
              </p>
            </Reveal>

            <Reveal delay={0.2}>
              <Link
                href="/contact"
                className="editorial-link inline-flex items-center gap-3 border-b border-[#181A1C] pb-2 text-xs font-semibold tracking-[0.2em] text-[#181A1C] uppercase transition-colors hover:border-[#3158A5] hover:text-[#3158A5]"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
