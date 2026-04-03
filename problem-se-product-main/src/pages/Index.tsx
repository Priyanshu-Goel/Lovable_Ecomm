import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import HowItWorks from "@/components/HowItWorks";
import TrustSection from "@/components/TrustSection";
import SampleResults from "@/components/SampleResults";
import Footer from "@/components/Footer";
import MobileChatCTA from "@/components/MobileChatCTA";

const Index = () => {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />
        <HowItWorks />
        <TrustSection />
        <SampleResults />
      </main>
      <Footer />
      <MobileChatCTA />
    </>
  );
};

export default Index;
