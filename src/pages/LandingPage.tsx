import { useState } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroSection } from "@/components/landing/HeroSection";
import { AboutSection } from "@/components/landing/AboutSection";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { ContactSection } from "@/components/landing/ContactSection";
import { Footer } from "@/components/landing/Footer";
import { AuthModal } from "@/components/AuthModal";

export function LandingPage() {
  const [authModal, setAuthModal] = useState<{ open: boolean; tab: "login" | "register" }>({
    open: false,
    tab: "login",
  });

  const openAuth = (tab: "login" | "register") => setAuthModal({ open: true, tab });
  const closeAuth = () => setAuthModal((s) => ({ ...s, open: false }));

  return (
    <div className="bg-slate-950 min-h-screen">
      <Navbar onOpenAuth={openAuth} />
      <HeroSection onOpenAuth={openAuth} />
      <AboutSection />
      <FeaturesSection />
      <HowItWorksSection />
      <ContactSection />
      <Footer />

      {authModal.open && (
        <AuthModal
          defaultTab={authModal.tab}
          onClose={closeAuth}
        />
      )}
    </div>
  );
}
