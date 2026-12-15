import { useTranslations } from "next-intl";
import {
  Store,
  PackagePlus,
  MessageCircle,
  Sparkles,
  BadgeCheck,
  Check,
} from "lucide-react";

export function MarketingSteps() {
  const t = useTranslations("landing");

  const steps = [
    {
      num: "01",
      icon: Store,
      title: t("step1Title"),
      desc: t("step1Desc"),
      color: "bg-[#F2EEFF] text-[#5B3CF5]",
      chip: (
        <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-bold text-[#0B0E1D]">
          <span>boutiki.tn/ma-marque</span>
          <BadgeCheck className="h-3.5 w-3.5 text-sky-500" />
        </span>
      ),
    },
    {
      num: "02",
      icon: PackagePlus,
      title: t("step2Title"),
      desc: t("step2Desc"),
      color: "bg-indigo-50 text-indigo-600",
      chip: (
        <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50/70 px-2.5 py-1 text-[10.5px] font-bold text-indigo-700">
          <span>Photos WebP</span>
          <span>•</span>
          <span>Prix DT</span>
        </span>
      ),
    },
    {
      num: "03",
      icon: MessageCircle,
      title: t("step3Title"),
      desc: t("step3Desc"),
      color: "bg-emerald-50 text-emerald-600",
      chip: (
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10.5px] font-bold text-emerald-700">
          <Check className="h-3 w-3" />
          <span>WhatsApp #1042</span>
        </span>
      ),
    },
  ];

  return (
    <section className="relative bg-white py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5B3CF5]/20 bg-[#F6F4FF] px-3.5 py-1 text-[10.5px] font-extrabold uppercase tracking-wider text-[#5B3CF5] sm:text-xs">
            <Sparkles className="h-3 w-3" />
            {t("stepsBadge")}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-3xl lg:text-4xl">
            {t("stepsTitle")}
          </h2>
          <p className="mt-2 text-xs text-slate-500 sm:text-base">
            {t("stepsSubtitle")}
          </p>
        </div>

        {/* 3 Architectural Bento Step Cards */}
        <div className="mt-7 grid grid-cols-1 gap-3 sm:mt-12 md:grid-cols-3 md:gap-6">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="chic-card group relative flex flex-col justify-between rounded-[24px] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#5B3CF5]/30 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12 ${step.color}`}
                    >
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight text-slate-200 transition-colors group-hover:text-[#5B3CF5]/30 sm:text-3xl">
                      {step.num}
                    </span>
                  </div>

                  <h3 className="mt-4 text-base font-extrabold text-[#0B0E1D] sm:text-lg">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-500 sm:text-sm">
                    {step.desc}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  {step.chip}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
