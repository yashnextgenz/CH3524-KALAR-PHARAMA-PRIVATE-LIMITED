import type { Metadata } from "next";
import React from "react";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ContactForm } from "@/components/contact/ContactForm";
import { COMPANY } from "@/data/company";
import { MiniMolecularAccent } from "@/components/three/MiniMolecularAccent";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with KALAR PHARMA PRIVATE LIMITED in Salem, Tamil Nadu.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Contact"
        title="Better access starts with better connections."
        description="Connect with KALAR PHARMA PRIVATE LIMITED to explore pharmaceutical marketing, distribution, and business collaboration opportunities."
        image="/images/cap-formulations.jpg"
        imageAlt="Pharmaceutical laboratory precision"
      />

      <section className="bg-[#FFFFFF] py-24 text-[#181A1C] lg:py-32">
        <div className="mx-auto max-w-[1400px] px-6 lg:px-12">
          <div className="grid grid-cols-1 gap-16 lg:grid-cols-12">
            {/* Left Corporate Office Details */}
            <div className="lg:col-span-5 space-y-10">
              <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.2em] text-[#181A1C]/50 uppercase">
                    Corporate Office
                  </p>
                  <h2 className="mt-3 font-editorial text-3xl text-[#181A1C]">
                    {COMPANY.name}
                  </h2>
                </div>
                <MiniMolecularAccent variant="cross" className="h-40 w-40 sm:h-48 sm:w-48" />
              </div>

              <div className="divide-y divide-[#E7E6E0] border-y border-[#E7E6E0] text-sm">
                <div className="py-5">
                  <p className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                    Address
                  </p>
                  <a
                    href={COMPANY.contact.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block leading-relaxed text-[#181A1C]/85 hover:text-[#3158A5]"
                  >
                    {COMPANY.contact.address}
                  </a>
                </div>

                <div className="py-5">
                  <p className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                    Email
                  </p>
                  <a
                    href={`mailto:${COMPANY.contact.email}`}
                    className="editorial-link mt-2 text-[#181A1C]"
                  >
                    {COMPANY.contact.email}
                  </a>
                </div>

                <div className="grid grid-cols-1 gap-6 py-5 sm:grid-cols-2">
                  <div>
                    <p className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                      Phone
                    </p>
                    <a
                      href={COMPANY.contact.phoneHref}
                      className="editorial-link mt-2 text-[#181A1C]"
                    >
                      {COMPANY.contact.phone}
                    </a>
                  </div>
                  <div>
                    <p className="text-[11px] tracking-[0.16em] text-[#181A1C]/50 uppercase">
                      Landline
                    </p>
                    <a
                      href={COMPANY.contact.landlineHref}
                      className="editorial-link mt-2 text-[#181A1C]"
                    >
                      {COMPANY.contact.landline}
                    </a>
                  </div>
                </div>

                <div className="py-5">
                  <a
                    href={COMPANY.contact.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link inline-flex items-center gap-2 text-xs font-semibold tracking-[0.18em] text-[#192B45] uppercase"
                  >
                    <span>WhatsApp: {COMPANY.contact.phone}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Right Minimalist Form */}
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
