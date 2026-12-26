import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { PageHeader } from "@/components/layout/PageHeader";
import { COMPANY } from "@/data/company";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for KALAR PHARMA PRIVATE LIMITED.",
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <PageHeader
        title="Privacy Policy"
        description={`Information handling practices for ${COMPANY.name}.`}
      />
      <section className="above pb-24 lg:pb-32">
        <div className="wrap t-body space-y-12 text-ink/80 [&>div]:max-w-[42rem]">
          <div>
            <h2 className="t-title text-midnight">
              1. Information We Collect
            </h2>
            <p className="mt-3">
              When you submit a business or distribution inquiry through our
              website, we collect only the contact details you voluntarily
              provide, such as your name, organization, email address, phone
              number, and inquiry message.
            </p>
          </div>
          <div>
            <h2 className="t-title text-midnight">
              2. How We Use Information
            </h2>
            <p className="mt-3">
              Submitted information is used solely to respond to pharmaceutical
              marketing, stockist/CFA fulfilment, wholesale distribution, or
              corporate inquiries addressed to {COMPANY.name}.
            </p>
          </div>
          <div>
            <h2 className="t-title text-midnight">
              3. Contact
            </h2>
            <p className="mt-3">
              For privacy-related questions, please contact{" "}
              <a
                href={`mailto:${COMPANY.contact.email}`}
                className="underline text-[#192B45]"
              >
                {COMPANY.contact.email}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
      <Blend from="ivory" to="night" />
    </>
  );
}
