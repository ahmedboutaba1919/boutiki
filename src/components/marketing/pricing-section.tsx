import Link from "next/link";
import { useTranslations } from "next-intl";
import { Check, Crown, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MarketingPricingSection() {
  const t = useTranslations("landing");
  const freeFeatures = t.raw("freeFeatures") as string[];
  const proFeatures = t.raw("proFeatures") as string[];

  return (
    <section id="pricing" className="bg-white py-12 sm:py-20">
      <div className="mx-auto max-w-5xl px-3.5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-3xl lg:text-4xl">
            {t("pricingTitle")}
          </h2>
          <p className="mt-2 text-xs text-slate-500 sm:text-base">
            {t("pricingSubtitle")}
          </p>
        </div>

        {/* Contrast Pair: Pure Porcelain Trial Card vs. Luxury Obsidian-Royal Pro Card */}
        <div className="mt-7 grid grid-cols-1 items-stretch gap-4 sm:mt-12 md:grid-cols-2 md:gap-7">
          {/* Plan Gratuit — Pure Porcelain */}
          <div className="chic-card flex min-w-0 flex-col justify-between rounded-[26px] p-5 sm:rounded-[30px] sm:p-8">
            <div className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="inline-block rounded-full bg-emerald-50 px-3 py-0.5 text-[10.5px] font-extrabold text-emerald-700 ring-1 ring-emerald-200/80 sm:text-xs">
                    {t("freeTrialPill")}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-[#0B0E1D] sm:text-xl">
                    {t("freePlanName")}
                  </h3>
                </div>
                <div className="text-end sm:hidden">
                  <span className="text-2xl font-extrabold tracking-tight text-[#0B0E1D]">
                    {t("freePlanPrice")}
                  </span>
                </div>
              </div>

              <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                {t("freePlanSub")}
              </p>

              <div className="mt-6 hidden items-baseline gap-1 border-b border-slate-100 pb-6 sm:flex">
                <span className="text-4xl font-extrabold tracking-tight text-[#0B0E1D]">
                  {t("freePlanPrice")}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
                {freeFeatures.map((item) => (
                  <li
                    key={item}
                    className="flex min-w-0 items-start gap-2.5 text-xs leading-snug text-slate-700 sm:text-sm"
                  >
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 sm:h-5 sm:w-5">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Button
              variant="outline"
              asChild
              className="mt-6 h-11 w-full rounded-full border-slate-200 text-xs font-extrabold text-[#0B0E1D] hover:border-[#5B3CF5]/40 hover:bg-[#F6F4FF] hover:text-[#5B3CF5] sm:mt-8 sm:h-12 sm:text-sm"
            >
              <Link href="/register">{t("startTrialShort")}</Link>
            </Button>
          </div>

          {/* Plan Pro 25 DT/mois — Deep Obsidian Luxury Card */}
          <div className="boutiki-obsidian-surface relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[26px] border border-[#5B3CF5]/35 p-5 text-white sm:rounded-[30px] sm:p-8">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full bg-[#6E4BFF]/30 blur-3xl"
            />

            <div className="relative min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-3 py-0.5 text-[10.5px] font-extrabold text-amber-300 ring-1 ring-amber-400/35 sm:text-xs">
                    <Crown className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    {t("proPlanBadge")}
                  </span>
                  <h3 className="mt-2 text-lg font-extrabold text-white sm:text-xl">
                    {t("proPlanName")}
                  </h3>
                </div>
                <div className="text-end sm:hidden">
                  <span className="text-2xl font-extrabold tracking-tight text-white">
                    {t("proPlanPrice")}
                  </span>
                  <span className="block text-[10px] text-white/70">
                    {t("proPlanPeriod")}
                  </span>
                </div>
              </div>

              <p className="mt-1 text-xs text-white/70 sm:text-sm">
                {t("proPlanSub")}
              </p>

              <div className="mt-6 hidden items-baseline gap-1.5 border-b border-white/10 pb-6 sm:flex">
                <span className="text-4xl font-extrabold tracking-tight text-white">
                  {t("proPlanPrice")}
                </span>
                <span className="text-sm font-medium text-white/70">
                  {t("proPlanPeriod")}
                </span>
              </div>

              <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3">
                {proFeatures.map((item) => (
                  <li
                    key={item}
                    className="flex min-w-0 items-start gap-2.5 text-xs leading-snug text-white/90 sm:text-sm"
                  >
                    <span className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#5B3CF5]/35 text-[#C4B5FD] ring-1 ring-[#7C5CFF]/40 sm:h-5 sm:w-5">
                      <Check className="h-3 w-3" />
                    </span>
                    <span className="min-w-0">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="/register?plan=pro"
              className="boutiki-pro-gradient relative mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-xs font-extrabold text-white transition-transform hover:-translate-y-0.5 sm:mt-8 sm:h-12 sm:text-sm"
            >
              <span>{t("chooseProCta")}</span>
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
