import type { Metadata } from "next";
import React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { DistributionSection } from "@/components/home/DistributionSection";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { COMPANY } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";
import { MiniMolecularAccent } from "@/components/three/MiniMolecularAccent";

export const metadata: Metadata = {
  title: "Distribution Network",
  description:
    "KALAR PHARMA PRIVATE LIMITED regional pharmaceutical distribution in Tamil Nadu and future Pan-India expansion strategy.",
};

export default function DistributionPage() {
  return (
    <>
      <PageHeader
        eyebrow="Distribution Network"
        title="From regional reach to wider possibilities."
        description="Anchored in Tamil Nadu with direct stockist, CFA fulfilment, and regional wholesale channels, with a long-term ambition for Pan-India reach."
        image="/images/cap-distribution.jpg"
        imageAlt="Clinical pharmacy and healthcare distribution environment"
      />

      <DistributionSection />

      <section className="border-t border-[#E7E6E0] bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <div className="space-y-4">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#3158A5] uppercase">
                  Current Operations
                </p>
                <h2 className="font-editorial text-3xl text-[#181A1C] sm:text-4xl">
                  Tamil Nadu Regional Focus
                </h2>
                <p className="text-sm leading-relaxed text-[#181A1C]/70 sm:text-base">
                  Coordinated from Salem, Tamil Nadu, our distribution approach
                  focuses on reliable stockist fulfilment, CFA coordination, and
                  regional wholesale supply for hospitals, clinics, and pharmacies.
                </p>
                <div className="pt-2">
                  <MiniMolecularAccent variant="vial" className="h-44 w-44 sm:h-52 sm:w-52" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="space-y-6 border-t border-[#E7E6E0] pt-10 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-16">
                <p className="text-[11px] font-medium tracking-[0.2em] text-[#181A1C]/50 uppercase">
                  Future Ambition
                </p>
                <h2 className="font-editorial text-3xl text-[#181A1C] sm:text-4xl">
                  Strategic Expansion Direction
                </h2>
                <div className="space-y-6">
                  {COMPANY.futureExpansion.map((item) => (
                    <div key={item.title} className="border-t border-[#E7E6E0] pt-4">
                      <h3 className="font-primary text-lg font-medium text-[#181A1C]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#181A1C]/65">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
