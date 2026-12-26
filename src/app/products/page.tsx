import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { Ambient } from "@/components/ambient/Ambient";
import { BrandsOpening, Portfolio } from "@/components/chapters/brands";
import { NextChapter } from "@/components/chapters/NextChapter";

export const metadata: Metadata = {
  title: "Brand Portfolio",
  description:
    "Explore KALAR PHARMA PRIVATE LIMITED's brand portfolio: MEROMAKE, PAIRSET, ENEXOPAIR, CEFOPAIR, and PIPTASK.",
};

export default function ProductsPage() {
  return (
    <>
      <div className="relative">
        <Ambient scene="gallery" bottom="soft" />
        <BrandsOpening />
        <Portfolio />
      </div>
      <Blend from="ivory" to="night" />
      <NextChapter href="/distribution" title="Distribution network" />
    </>
  );
}
