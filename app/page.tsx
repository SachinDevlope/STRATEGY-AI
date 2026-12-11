import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import DashboardPreview from "@/components/landing/DashboardPreview";
import InterviewSection from "@/components/landing/InterviewSection";
import AnalyzerSection from "@/components/landing/AnalyzerSection";
import VideoBand from "@/components/landing/VideoBand";
import WhySection from "@/components/landing/WhySection";
import FinalCta from "@/components/FinalCta";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      {/* Offset for the fixed nav. */}
      <main className="flex-grow pt-[104px]">
        <Hero />
        <DashboardPreview />
        <InterviewSection />
        <AnalyzerSection />
        <VideoBand />
        <WhySection />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
