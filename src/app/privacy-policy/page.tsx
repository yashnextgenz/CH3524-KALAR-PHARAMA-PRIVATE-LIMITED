import type { Metadata } from "next";
import React from "react";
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
        eyebrow="Legal"
        title="Privacy Policy"
        description={`Information handling practices for ${COMPANY.name}.`}
      />
      <section className="bg-[#FFFFFF] py-20 text-[#181A1C] lg:py-28">
        <div className="mx-auto max-w-3xl space-y-10 px-6 text-sm leading-relaxed text-[#181A1C]/75 lg:px-12">
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              1. Information We Collect
            </h2>
            <p className="mt-2">
              When you submit a business or distribution inquiry through our
              website, we collect only the contact details you voluntarily
              provide, such as your name, organization, email address, phone
              number, and inquiry message.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              2. How We Use Information
            </h2>
            <p className="mt-2">
              Submitted information is used solely to respond to pharmaceutical
              marketing, stockist/CFA fulfilment, wholesale distribution, or
              corporate inquiries addressed to {COMPANY.name}.
            </p>
          </div>
          <div>
            <h2 className="font-editorial text-2xl text-[#181A1C]">
              3. Contact
            </h2>
            <p className="mt-2">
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
    </>
  );
}
