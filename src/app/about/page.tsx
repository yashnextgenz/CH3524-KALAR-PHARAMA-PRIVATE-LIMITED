import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { COMPANY, CORE_VALUES } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";
import { MiniMolecularAccent } from "@/components/three/MiniMolecularAccent";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about KALAR PHARMA PRIVATE LIMITED, our mission, vision, core values, and commitment to accessible healthcare.",
};

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="About KALAR PHARMA"
        title="Built on the belief that quality medicines should be accessible to everyone."
        description={COMPANY.description}
        image="/images/intro-vials.jpg"
        imageAlt="Pharmaceutical laboratory glassware in soft daylight"
      />

      {/* Editorial Story & Visual Split */}
      <section className="bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 border-b border-[#E7E6E0] pb-16 lg:grid-cols-12 lg:pb-24">
            <div className="min-w-0 lg:col-span-6 space-y-6">
              <Reveal>
                <p className="text-[11px] font-medium tracking-[0.22em] text-[#3158A5] uppercase">
                  Who We Are
                </p>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-primary text-3xl leading-[1.1] font-light sm:text-5xl">
                  A disciplined approach to{" "}
                  <span className="font-editorial italic font-normal text-[#192B45]">
                    dependable
                  </span>{" "}
                  healthcare.
                </h2>
              </Reveal>
              <Reveal delay={0.14}>
                <p className="text-base leading-relaxed text-[#181A1C]/75">
                  Headquartered in Salem, Tamil Nadu, KALAR PHARMA PRIVATE
                  LIMITED focuses on pharmaceutical marketing, direct stockist
                  and CFA fulfilment, regional wholesale distribution, and
                  third-party pharmaceutical formulations.
                </p>
              </Reveal>
            </div>

            <div className="min-w-0 lg:col-span-6">
              <Reveal delay={0.1}>
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3ED]">
                  <Image
                    src="/images/hero-lab.jpg"
                    alt="Contemporary pharmaceutical research environment"
                    fill
                    sizes="(max-width: 1024px) 100vw, 48vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            </div>
          </div>

          {/* Mission & Vision with 3D Pharmaceutical Capsule */}
          <div className="mt-16 grid grid-cols-1 items-center gap-12 lg:mt-20 lg:grid-cols-12 lg:gap-12">
            <Reveal className="lg:col-span-5">
              <div className="space-y-4">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#3158A5] uppercase">
                  Mission
                </p>
                <h2 className="font-editorial text-3xl text-[#181A1C] sm:text-4xl">
                  Bridging quality healthcare and affordability.
                </h2>
                <p className="text-base leading-relaxed text-[#181A1C]/70">
                  {COMPANY.mission}
                </p>
              </div>
            </Reveal>

            <div className="flex justify-center lg:col-span-2">
              <MiniMolecularAccent variant="capsule" className="h-52 w-52 sm:h-60 sm:w-60" />
            </div>

            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="space-y-4 border-t border-[#E7E6E0] pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#3158A5] uppercase">
                  Vision
                </p>
                <h2 className="font-editorial text-3xl text-[#181A1C] sm:text-4xl">
                  Dependable healthcare solutions, responsibly delivered.
                </h2>
                <p className="text-base leading-relaxed text-[#181A1C]/70">
                  {COMPANY.vision}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="border-t border-[#E7E6E0] bg-[#F5F3ED] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-[#E7E6E0] pb-8 sm:flex-row sm:items-end lg:mb-16">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
                Core Values
              </p>
              <h2 className="font-primary text-3xl font-light sm:text-5xl">
                Principles that guide{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  every decision.
                </span>
              </h2>
            </div>
            <MiniMolecularAccent variant="molecule" className="h-44 w-44 sm:h-52 sm:w-52" />
          </div>

          <div className="grid grid-cols-1 gap-px bg-[#E7E6E0] sm:grid-cols-2 lg:grid-cols-3">
            {CORE_VALUES.map((val, idx) => (
              <Reveal key={val.code} delay={idx * 0.05}>
                <div className="group h-full bg-[#FFFFFF] p-8 transition-colors duration-300 hover:bg-[#F5F3ED]/60 sm:p-10">
                  <div className="flex items-center justify-between">
                    <span className="font-editorial text-2xl italic text-[#3158A5]">
                      {val.code}
                    </span>
                    <span className="h-px w-8 bg-[#E7E6E0] transition-all duration-300 group-hover:w-12 group-hover:bg-[#3158A5]" />
                  </div>
                  <h3 className="mt-6 font-primary text-2xl font-normal text-[#181A1C]">
                    {val.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#181A1C]/65">
                    {val.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Future Expansion */}
      <section className="bg-[#192B45] py-20 text-[#F5F3ED] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-[11px] font-medium tracking-[0.22em] text-[#A4B2A0] uppercase">
                Future Direction
              </p>
              <h2 className="font-editorial text-4xl font-normal sm:text-5xl">
                Measured growth beyond our initial market.
              </h2>
              <p className="text-sm leading-relaxed text-[#F5F3ED]/70 sm:text-base">
                Anchored in Tamil Nadu, India, we are establishing disciplined
                operations for future therapeutic and regional expansion.
              </p>
              <div className="pt-4">
                <MiniMolecularAccent variant="dna" light className="h-48 w-48 sm:h-56 sm:w-56" />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 gap-8 sm:grid-cols-2">
              {COMPANY.futureExpansion.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 0.08}>
                  <div className="border-t border-white/20 pt-6 space-y-3">
                    <p className="text-[11px] tracking-[0.18em] text-[#A4B2A0] uppercase">
                      Planned Ambition
                    </p>
                    <h3 className="font-primary text-2xl font-normal">
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#F5F3ED]/70">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
