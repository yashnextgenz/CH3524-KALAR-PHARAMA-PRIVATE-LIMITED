import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { BusinessOpening, Capabilities, Partners } from "@/components/chapters/business";
import { NextChapter } from "@/components/chapters/NextChapter";

export const metadata: Metadata = {
  title: "Our Business",
  description:
    "Pharmaceutical marketing, direct stockist & CFA fulfilment, regional wholesale distribution, and third-party formulations at KALAR PHARMA PRIVATE LIMITED.",
};

export default function OurBusinessPage() {
  return (
    <>
      <BusinessOpening />
      <Blend from="deep" to="ivory" />
      <Capabilities />
      <Blend from="ivory" to="deep" />
      <Partners />
      <NextChapter href="/therapeutics" title="Therapeutic portfolio" />
    </>
  );
}
