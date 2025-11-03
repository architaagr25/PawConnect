import React from "react";
import Navbar from "../components/Navbar";
import HeroSection from "../components/HeroSection";
import FeatureCards from "../components/FeatureCards";
import StatsSection from "../components/StatsSection";
import MapPreview from "../components/MapPreview";
import CTASection from "../components/CTASection";

const LandingPage = () => {
  return (
    <div className="overflow-hidden">
      <Navbar />
      <HeroSection />
      <FeatureCards />
      <StatsSection />
      <MapPreview />
      <CTASection />
    </div>
  );
};

export default LandingPage;
