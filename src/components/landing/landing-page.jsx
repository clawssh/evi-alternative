import { LandingHeader } from "@/components/landing/landing-header.jsx";
import { LandingHero } from "@/components/landing/landing-hero.jsx";

export function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      <LandingHeader />
      <LandingHero />
    </main>
  );
}
