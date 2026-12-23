import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { BUSINESS_SEGMENTS, TARGET_CUSTOMERS } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";
import { MiniMolecularAccent } from "@/components/three/MiniMolecularAccent";

export const metadata: Metadata = {
  title: "Our Business",
  description:
    "Pharmaceutical marketing, direct stockist & CFA fulfilment, regional wholesale distribution, and third-party formulations at KALAR PHARMA PRIVATE LIMITED.",
};

export default function OurBusinessPage() {
  return (
    <>
      <PageHeader
        eyebrow="Our Business"
        title="Connecting the pharmaceutical ecosystem with discipline and care."
        description="Structured across pharmaceutical marketing, direct stockist and CFA fulfilment, regional wholesale distribution, and third-party formulations."
        image="/images/cap-fulfilment.jpg"
        imageAlt="Clean pharmaceutical fulfilment corridor"
      />

      <section className="bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] space-y-16 px-6 sm:space-y-24 lg:px-12">
          <div className="flex flex-col items-start justify-between gap-6 border-b border-[#E7E6E0] pb-10 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#3158A5] uppercase">
                Core Capabilities
              </p>
              <h2 className="font-primary max-w-2xl text-3xl font-light sm:text-5xl">
                Integrated pharmaceutical{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  operations.
                </span>
              </h2>
            </div>
            <MiniMolecularAccent variant="vial" className="h-48 w-48 sm:h-56 sm:w-56" />
          </div>
          {BUSINESS_SEGMENTS.map((seg, idx) => (
            <Reveal key={seg.number} delay={0.05}>
              <div className="group grid grid-cols-1 items-center gap-10 border-b border-[#E7E6E0] pb-14 sm:gap-12 sm:pb-20 lg:grid-cols-12">
                <div
                  className={`min-w-0 lg:col-span-6 ${
                    idx % 2 === 1 ? "lg:order-2" : ""
                  }`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5F3ED]">
                    <Image
                      src={seg.image}
                      alt={seg.imageAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 48vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                </div>

                <div
                  className={`min-w-0 lg:col-span-6 space-y-4 sm:space-y-5 ${
                    idx % 2 === 1 ? "lg:order-1" : ""
                  }`}
                >
                  <span className="font-editorial text-4xl italic text-[#3158A5]">
                    {seg.number}
                  </span>
                  <h2 className="font-primary text-2xl font-normal text-[#181A1C] sm:text-4xl">
                    {seg.title}
                  </h2>
                  <p className="text-base font-medium text-[#181A1C]/85">
                    {seg.summary}
                  </p>
                  <p className="text-sm leading-relaxed text-[#181A1C]/65 sm:text-base">
                    {seg.detail}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-[#181A1C] py-16 text-[#F5F3ED] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-white/15 pb-8 sm:flex-row sm:items-end lg:mb-14">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#A4B2A0] uppercase">
                Who We Serve
              </p>
              <h2 className="font-editorial text-3xl font-normal sm:text-5xl">
                Partners across the healthcare spectrum.
              </h2>
            </div>
            <MiniMolecularAccent variant="cross" light className="h-44 w-44 sm:h-52 sm:w-52" />
          </div>

          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-10">
            {TARGET_CUSTOMERS.map((cust, idx) => (
              <Reveal key={cust.title} delay={idx * 0.06}>
                <div className="group h-full border-t border-white/15 pt-6 transition-colors duration-300 hover:border-[#A4B2A0] space-y-3">
                  <span className="font-editorial text-xl italic text-[#A4B2A0]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-primary text-xl font-normal">
                    {cust.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#F5F3ED]/65">
                    {cust.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
