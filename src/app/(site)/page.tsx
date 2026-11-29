import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import OpportunityCategories from "@/components/home/OpportunityCategories";
import FeaturedTraining from "@/components/home/FeaturedTraining";
import LatestInternships from "@/components/home/LatestInternships";
import FeaturedInstitutions from "@/components/home/FeaturedInstitutions";
import HowItWorks from "@/components/home/HowItWorks";
import HomeFaq from "@/components/home/HomeFaq";
import OrganizationCTA from "@/components/home/OrganizationCTA";

export const metadata: Metadata = {
  description: "Explore Rwanda’s training, internship and institution directories with AsyncAfrica and see which opportunities are available.",
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <OpportunityCategories />
      <FeaturedTraining />
      <HowItWorks />
      <LatestInternships />
      <FeaturedInstitutions />
      <OrganizationCTA />
      <HomeFaq />
    </>
  );
}
