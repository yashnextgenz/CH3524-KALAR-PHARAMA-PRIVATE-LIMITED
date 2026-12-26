import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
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
        title="Terms and Conditions"
        description={`Terms governing corporate website use for ${COMPANY.name}.`}
      />
      <section className="above pb-24 lg:pb-32">
        <div className="wrap t-body space-y-12 text-ink/80 [&>div]:max-w-[42rem]">
          <div>
            <h2 className="t-title text-midnight">
              1. Corporate Information Purpose
            </h2>
            <p className="mt-3">
              This website provides corporate and business information about{" "}
              {COMPANY.name}. Content on this site is not intended as medical
              advice or as a substitute for consultation with a qualified
              healthcare professional.
            </p>
          </div>
          <div>
            <h2 className="t-title text-midnight">
              2. Intellectual Property
            </h2>
            <p className="mt-3">
              All brand names, including MEROMAKE, PAIRSET, ENEXOPAIR, CEFOPAIR,
              and PIPTASK, as well as website design and content, remain the
              property of {COMPANY.name}.
            </p>
          </div>
          <div>
            <h2 className="t-title text-midnight">
              3. Jurisdiction
            </h2>
            <p className="mt-3">
              These terms are governed by the applicable laws of India, with
              corporate operations headquartered in Salem, Tamil Nadu.
            </p>
          </div>
        </div>
      </section>
      <Blend from="ivory" to="night" />
    </>
  );
}
