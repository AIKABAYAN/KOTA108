import Image from "next/image";
import HeroSection from "@/components/organisms/landing/HeroSection";
import HowItWorksSection from "@/components/organisms/landing/HowItWorksSection";
import FeaturesSection from "@/components/organisms/landing/FeaturesSection";
import Footer from "@/components/organisms/landing/Footer";

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-primary-lighter dark:bg-gray-900 relative transition-colors duration-300">
      {/* Background Elements PNG - Preserved aspect ratio, no cropping */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Top Left - Horizontal Large */}
        <div className="absolute -top-32 -left-40 w-[850px] h-[850px] opacity-35 saturate-150 brightness-90 blur-[2px]">
          <Image
            src="/icons/bg-element.png"
            alt=""
            width={850}
            height={850}
            className="w-full h-full object-contain"
            style={{ filter: "blur(1px)" }}
          />
        </div>

        {/* Bottom Right - Vertical Extra Large */}
        <div className="absolute -bottom-56 -right-32 w-[900px] h-[900px] opacity-40 saturate-150 brightness-90 blur-[2px]">
          <Image
            src="/icons/bg-element.png"
            alt=""
            width={900}
            height={900}
            className="w-full h-full object-contain rotate-180"
            style={{ filter: "blur(1px)" }}
          />
        </div>
      </div>

      {/* Overlay untuk smoothing tambahan */}
      <div className="absolute inset-0 bg-primary-lighter/10 dark:bg-gray-900/10 backdrop-blur-[0.5px]" />
      <div className="relative z-10">
        <HeroSection />
        <HowItWorksSection />
        <FeaturesSection />
        <Footer />
      </div>
    </div>
  );
};

export default LandingPage;
