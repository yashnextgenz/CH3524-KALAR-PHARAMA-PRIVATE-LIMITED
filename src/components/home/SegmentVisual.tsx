import React from "react";
import Image from "next/image";
import { BUSINESS_SEGMENTS } from "@/data/company";
import { TamilNaduMap } from "@/components/home/TamilNaduMap";

/**
 * Regional distribution is shown as the actual region. The stock photo it
 * replaces was an empty architectural interior.
 */
export function SegmentVisual({
  segment,
  sizes,
}: {
  segment: (typeof BUSINESS_SEGMENTS)[number];
  sizes: string;
}) {
  if (segment.number === "03") {
    return (
      <div className="absolute inset-0 flex items-center bg-[#192B45]">
        <TamilNaduMap tone="dark" className="h-full w-full" />
      </div>
    );
  }
  return (
    <Image
      src={segment.image}
      alt={segment.imageAlt}
      fill
      sizes={sizes}
      className="graded object-cover group-hover:scale-[1.03]"
    />
  );
}
