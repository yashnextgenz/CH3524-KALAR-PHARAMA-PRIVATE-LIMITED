import type { Metadata } from "next";
import React from "react";
import { Blend } from "@/components/ambient/Blend";
import { Ambient } from "@/components/ambient/Ambient";
import Image from "next/image";
import { AboutOpening, Growth, Purpose, Values } from "@/components/chapters/about";
import { Glance, Onward, Questions } from "@/components/chapters/glance";
import { NextChapter } from "@/components/chapters/NextChapter";
import { Leadership, Record, Story } from "@/components/chapters/profile";
import { Lines, Photo } from "@/components/ui/TextReveal";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about KALAR PHARMA PRIVATE LIMITED, our mission, vision, core values, and commitment to accessible healthcare.",
};

export default function AboutPage() {
  return (
    <>
      <div className="relative">
        <Ambient scene="daylight" bottom="soft" />
        <AboutOpening />
        <Glance />

        {/* Who we are */}
        <section className="wrap above grid gap-10 pt-24 lg:grid-cols-12 lg:items-center lg:gap-0 lg:pt-[22vh]">
          <Photo className="aspect-[4/5] lg:col-span-4" opens="right">
            <Image
              src="/images/thera-anti-infectives-neutral.jpg"
              alt="Scientist looking through a microscope and taking notes"
              fill
              sizes="(max-width: 1024px) 92vw, 34vw"
              className="object-cover object-[30%_center]"
            />
          </Photo>
          <div className="lg:col-span-6 lg:col-start-6">
            <Lines
              className="t-title text-midnight lg:text-[3.5rem]"
              lines={["A disciplined approach to dependable healthcare."]}
            />
            <p className="t-lead mt-6 max-w-[36rem] text-ink/80">
              Headquartered in Salem, Tamil Nadu, KALAR PHARMA PRIVATE LIMITED
              focuses on pharmaceutical marketing, direct stockist and CFA
              fulfilment, regional wholesale distribution, and third-party
              pharmaceutical formulations.
            </p>
          </div>
        </section>

        <Story />
        <Purpose />
        <div id="values" className="scroll-mt-10">
          <Values />
        </div>
        <Leadership />
        <Questions />
        <Record />
      </div>
      <Growth />
      <Onward />
      <Blend from="mist" to="night" />
      <NextChapter href="/our-business" title="Our business" />
    </>
  );
}
