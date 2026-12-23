import React from "react";
import { LandingDnaWrapper } from "@/components/home/LandingDnaWrapper";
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
    <LandingDnaWrapper>
      <HeroSection />
      <BrandStorySection />
      <ExpertiseSection />
      <TherapeuticSection />
      <BrandPortfolioSection />
      <DistributionSection />
      <MissionVisionSection />
      <ContactCtaSection />
    </LandingDnaWrapper>
  );
}
