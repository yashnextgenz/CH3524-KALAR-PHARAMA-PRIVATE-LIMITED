import React from "react";
import Image from "next/image";
import Link from "next/link";
import { COMPANY } from "@/data/company";
import { Lines, Photo, Reading } from "@/components/ui/TextReveal";
import { Ambient } from "@/components/ambient/Ambient";
import { MoleculeWindow } from "@/components/layout/Night";

export function BrandStorySection() {
  return (
    <section id="introduction" data-nav="/about" className="relative">
      <Ambient scene="morning" top="cross" bottom="soft" />
      <div data-dna-scene="introduction" className="wrap above pt-10 lg:pt-[8vh]">
        <Lines
          className="t-display text-midnight"
          lines={[
            <span key="a" className="block max-w-[11em]">
              Healthcare is not just a business.
            </span>,
            <span key="b" className="t-serif block italic lg:pl-[1.35em]">
              It is a responsibility.
            </span>,
          ]}
        />
      </div>

      {/* Copy, then the molecule's lane, then the pictures */}
      <div
        data-dna-scene="story"
        className="frame above mt-14 grid gap-12 lg:mt-[22vh] lg:grid-cols-12 lg:items-center lg:gap-0"
      >
        <div className="px-(--gutter) lg:col-span-4 lg:pr-0">
          <Reading className="t-lead">{COMPANY.description}</Reading>
          <p data-clear className="t-body mt-6 text-ink/75">
            Focused on pharmaceutical marketing, direct stockist and CFA
            fulfilment, regional wholesale distribution, and third-party
            formulations, we serve corporate hospitals, clinics, chain
            pharmacies, stockists, and healthcare professionals across Tamil
            Nadu.
          </p>
          <Link href="/about" className="link mt-6 text-midnight">
            About KALAR PHARMA
          </Link>
        </div>
        {/* Two upright pictures, stepped */}
        <div className="grid grid-cols-[0.8fr_1fr] gap-3 px-(--gutter) sm:gap-5 lg:col-span-6 lg:col-start-7 lg:pl-0">
        <Photo opens="right" className="mt-[34%] aspect-[3/4]">
          <Image
            src="/images/cap-fulfilment.jpg"
            alt="Scientist working at a microscope beside stocked shelves"
            fill
            sizes="(max-width: 1024px) 42vw, 21vw"
            className="object-cover object-[60%_40%]"
          />
        </Photo>
        <Photo className="aspect-[3/4] self-start">
          <Image
            src="/images/intro-vials.jpg"
            alt="Two sealed glass vials held in laboratory clamps"
            fill
            sizes="(max-width: 1024px) 52vw, 27vw"
            className="object-cover object-[40%_center]"
          />
        </Photo>
        </div>
      </div>
      <MoleculeWindow />
    </section>
  );
}
