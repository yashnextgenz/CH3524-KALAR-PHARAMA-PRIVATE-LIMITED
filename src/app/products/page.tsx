import type { Metadata } from "next";
import React from "react";
import Image from "next/image";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { BRAND_PORTFOLIO, THERAPEUTIC_CATEGORIES } from "@/data/company";
import { Reveal } from "@/components/ui/TextReveal";
import { MiniMolecularAccent } from "@/components/three/MiniMolecularAccent";

export const metadata: Metadata = {
  title: "Product Portfolio",
  description:
    "Explore KALAR PHARMA PRIVATE LIMITED's therapeutic segments and brand portfolio: MEROMAKE, PAIRSET, ENEXOPAIR, CEFOPAIR, and PIPTASK.",
};

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Product Portfolio"
        title="Essential therapeutic segments and five distinct brands."
        description="Focused on anti-infectives, anticoagulants, plasma and anti-plasma ranges, and third-party formulations."
        image="/images/cap-marketing.jpg"
        imageAlt="Pharmaceutical product portfolio packaging"
      />

      {/* Therapeutic Categories */}
      <section className="bg-[#FFFFFF] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-[#E7E6E0] pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
                Therapeutic Focus
              </p>
              <h2 className="font-primary text-3xl font-light sm:text-5xl">
                Core therapeutic{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  segments.
                </span>
              </h2>
            </div>
            <MiniMolecularAccent variant="molecule" className="h-44 w-44 sm:h-52 sm:w-52" />
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-12">
            {THERAPEUTIC_CATEGORIES.map((cat, idx) => (
              <Reveal key={cat.id} delay={idx * 0.06}>
                <div className="group border-b border-[#E7E6E0] pb-8 sm:pb-10">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3ED]">
                    <Image
                      src={cat.image}
                      alt={cat.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 48vw"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-primary text-2xl font-normal text-[#181A1C]">
                      <span className="mr-3 font-editorial italic text-[#3158A5]">
                        {cat.code}
                      </span>
                      {cat.title}
                    </h3>
                    <span className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                      {cat.subtitle}
                    </span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#181A1C]/65">
                    {cat.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Brand Portfolio Showcase */}
      <section className="border-t border-[#E7E6E0] bg-[#F5F3ED] py-16 text-[#181A1C] sm:py-24 lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="mb-12 flex flex-col items-start justify-between gap-6 border-b border-[#E7E6E0] pb-8 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-[11px] font-medium tracking-[0.22em] text-[#181A1C]/55 uppercase">
                Brand Portfolio
              </p>
              <h2 className="font-primary text-3xl font-light sm:text-5xl">
                Five brands.{" "}
                <span className="font-editorial italic font-normal text-[#192B45]">
                  One shared commitment.
                </span>
              </h2>
            </div>
            <MiniMolecularAccent variant="capsule" className="h-44 w-44 sm:h-52 sm:w-52" />
          </div>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-3">
            {BRAND_PORTFOLIO.map((brand, idx) => (
              <Reveal key={brand.slug} delay={idx * 0.06}>
                <article className="group flex h-full flex-col justify-between border border-[#E7E6E0] bg-[#FFFFFF] p-6 transition-colors duration-300 hover:border-[#192B45]/40 sm:p-8">
                  <div>
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5F3ED]">
                      <Image
                        src={brand.image}
                        alt={`${brand.name} visual identity`}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                      />
                      <span className="absolute top-3 left-3 bg-[#F5F3ED]/95 px-2.5 py-1 text-[10px] font-medium tracking-[0.18em] text-[#181A1C] uppercase">
                        {brand.index}
                      </span>
                    </div>
                    <h3 className="mt-6 font-editorial text-3xl font-normal text-[#181A1C] sm:text-4xl">
                      {brand.name}
                    </h3>
                  </div>

                  <p className="mt-4 border-t border-[#E7E6E0] pt-4 text-xs leading-relaxed text-[#181A1C]/65">
                    {brand.note}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <p className="mt-10 max-w-3xl text-xs leading-relaxed text-[#181A1C]/60">
            Regulatory &amp; Information Notice: Product information on this
            website is intended strictly for corporate and business
            communication with authorized healthcare professionals, stockists,
            and institutional partners.
          </p>
        </div>
      </section>

      <ContactCtaSection />
    </>
  );
}
