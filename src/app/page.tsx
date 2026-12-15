import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingHero } from "@/components/marketing/hero";
import { MarketingSteps } from "@/components/marketing/steps";
import { MarketingFeatures } from "@/components/marketing/features";
import { MarketingPricingSection } from "@/components/marketing/pricing-section";
import { MarketingFaqSection } from "@/components/marketing/faq-section";
import { MarketingFooter } from "@/components/marketing/footer";

export default function HomePage() {
  // localhost:3000 affiche TOUJOURS la page d'accueil Boutiki (même si un compte est déjà ouvert),
  // permettant de créer un nouveau compte séparé ou de se connecter à tout moment.
  return (
    <div className="flex min-h-screen w-full max-w-[100vw] flex-col overflow-x-hidden pb-20 md:pb-0">
      <MarketingNavbar />
      <main className="flex-1">
        <MarketingHero />
        <MarketingSteps />
        <MarketingFeatures />
        <MarketingPricingSection />
        <MarketingFaqSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
