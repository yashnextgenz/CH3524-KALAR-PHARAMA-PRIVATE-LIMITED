import type { Metadata } from "next";
import React from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { COMPANY } from "@/data/company";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "Terms and Conditions for KALAR PHARMA PRIVATE LIMITED.",
};

export default function TermsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Legal"
        title="Terms and Conditions"
        description={`Terms governing corporate website use for ${COMPANY.name}.`}
      />
      <section className="bg-[#FFFFFF] py-20 text-[#181A1C] lg:py-28">
        <div className="mx-auto max-w-3xl space-y-10 px-6 text-sm leading-relaxed text-[#181A1C]/75 lg:px-12">
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              1. Corporate Information Purpose
            </h2>
            <p className="mt-2">
              This website provides corporate and business information about{" "}
              {COMPANY.name}. Content on this site is not intended as medical
              advice or as a substitute for consultation with a qualified
              healthcare professional.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              2. Intellectual Property
            </h2>
            <p className="mt-2">
              All brand names, including MEROMAKE, PAIRSET, ENEXOPAIR, CEFOPAIR,
              and PIPTASK, as well as website design and content, remain the
              property of {COMPANY.name}.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              3. Jurisdiction
            </h2>
            <p className="mt-2">
              These terms are governed by the applicable laws of India, with
              corporate operations headquartered in Salem, Tamil Nadu.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
