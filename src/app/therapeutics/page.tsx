import type { Metadata } from "next";
import React from "react";
import { Ambient } from "@/components/ambient/Ambient";
import { NextChapter } from "@/components/chapters/NextChapter";
import { Plates, TherapeuticsOpening } from "@/components/chapters/therapeutics";

export const metadata: Metadata = {
  title: "Therapeutic Portfolio",
  description:
    "KALAR PHARMA PRIVATE LIMITED's therapeutic segments: anti-infectives, anticoagulants, plasma and anti-plasma ranges, and third-party formulations.",
};

export default function TherapeuticsPage() {
  return (
    <>
      <div data-night className="on-dark ground-night relative text-ivory">
        <Ambient scene="bench" bottom="soft" />
        <TherapeuticsOpening />
        <Plates />
        <p className="wrap above max-w-[60rem] pb-16 text-sm leading-relaxed text-ivory/75 lg:ml-0">
          Regulatory and information notice: product information on this website
          is intended strictly for corporate and business communication with
          authorized healthcare professionals, stockists, and institutional
          partners.
        </p>
      </div>
      <NextChapter href="/products" title="Our brands" />
    </>
  );
}
