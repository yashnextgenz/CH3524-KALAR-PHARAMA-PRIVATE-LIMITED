import React from "react";
import { DnaStage } from "@/components/three/DnaStage";
import { Night } from "@/components/layout/Night";
import { HeroSection } from "@/components/home/HeroSection";
import { BrandStorySection } from "@/components/home/BrandStorySection";
import { ExpertiseSection } from "@/components/home/ExpertiseSection";
import { TherapeuticSection } from "@/components/home/TherapeuticSection";
import { BrandPortfolioSection } from "@/components/home/BrandPortfolioSection";
import { DistributionSection } from "@/components/home/DistributionSection";
import { MissionVisionSection } from "@/components/home/MissionVisionSection";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export default function HomePage() {
  return (
    <DnaStage>
      <Night ambient="hero" dawn="approach">
        <HeroSection />
      </Night>
      <BrandStorySection />
      <ExpertiseSection />
      <Night ambient="laboratory" dusk="inspect" dawn="emerge">
        <TherapeuticSection />
      </Night>
      <BrandPortfolioSection />
      <DistributionSection />
      <Night ambient="horizon" dusk="reveal">
        <MissionVisionSection />
        <ContactCtaSection />
      </Night>
    </DnaStage>
  );
}
