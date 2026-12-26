import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { Channel, DistributionOpening, Expansion } from "@/components/chapters/distribution";
import { NextChapter } from "@/components/chapters/NextChapter";

export const metadata: Metadata = {
  title: "Distribution Network",
  description:
    "KALAR PHARMA PRIVATE LIMITED regional pharmaceutical distribution in Tamil Nadu and future Pan-India expansion strategy.",
};

export default function DistributionPage() {
  return (
    <>
      <DistributionOpening />
      <Blend from="night" to="ivory" />
      <Channel />
      <Blend from="ivory" to="deep" />
      <Expansion />
      <NextChapter href="/about" title="About Kalar" />
    </>
  );
}
