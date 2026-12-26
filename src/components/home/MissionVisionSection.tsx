import React from "react";
import { COMPANY } from "@/data/company";
import { Lines, Reading } from "@/components/ui/TextReveal";

/** Two statements at opposite corners, with the molecule laid between them. */
export function MissionVisionSection() {
  return (
    <section data-dna-scene="mission" className="relative pb-24 lg:min-h-[122vh] lg:pb-0">
      <div className="wrap above flex flex-col gap-24 lg:min-h-[122vh] lg:justify-between lg:gap-0">
        <div className="lg:w-[44%]">
          <Lines className="t-display t-serif" lines={[COMPANY.missionShort]} />
          <p className="mt-7 text-sky">Our mission</p>
          <Reading className="t-lead mt-2 max-w-[32rem] text-ivory/90">{COMPANY.mission}</Reading>
        </div>
        <div className="lg:ml-auto lg:w-[42%]">
          <Lines className="t-display t-serif" lines={[COMPANY.visionShort]} />
          <p className="mt-7 text-sky">Our vision</p>
          <Reading className="t-lead mt-2 max-w-[32rem] text-ivory/90">{COMPANY.vision}</Reading>
        </div>
      </div>
    </section>
  );
}
