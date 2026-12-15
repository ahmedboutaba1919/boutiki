import type { Metadata } from "next";
import { MarketingNavbar } from "@/components/marketing/navbar";
import { MarketingPricingSection } from "@/components/marketing/pricing-section";
import { MarketingFaqSection } from "@/components/marketing/faq-section";
import { MarketingFooter } from "@/components/marketing/footer";

export const metadata: Metadata = {
  title: "Tarifs — 15 jours gratuits puis 25 DT/mois",
  description:
    "Testez votre boutique gratuitement pendant 15 jours sans carte bancaire, puis passez à l'abonnement Pro à 25 DT/mois.",
};

export default function PricingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <MarketingNavbar />
      <main className="flex-1">
        <MarketingPricingSection />
        <MarketingFaqSection />
      </main>
      <MarketingFooter />
    </div>
  );
}
