import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { Ambient } from "@/components/ambient/Ambient";
import { ContactDesk } from "@/components/chapters/contact";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Connect with KALAR PHARMA PRIVATE LIMITED in Salem, Tamil Nadu.",
};

export default function ContactPage() {
  return (
    <>
      <div className="relative">
        <Ambient scene="stillness" bottom="soft" />
        <ContactDesk />
      </div>
      <Blend from="ivory" to="night" />
    </>
  );
}
