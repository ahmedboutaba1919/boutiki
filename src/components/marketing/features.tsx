import { useTranslations } from "next-intl";
import {
  ShieldCheck,
  MessageCircle,
  Globe,
  Smartphone,
  MapPin,
  CheckCircle2,
} from "lucide-react";

export function MarketingFeatures() {
  const t = useTranslations("landing");

  const features = [
    {
      icon: ShieldCheck,
      title: t("feat1Title"),
      desc: t("feat1Desc"),
      bg: "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/70",
    },
    {
      icon: MessageCircle,
      title: t("feat2Title"),
      desc: t("feat2Desc"),
      bg: "bg-[#25D366]/12 text-[#16A34A] ring-1 ring-emerald-200/70",
    },
    {
      icon: Globe,
      title: t("feat3Title"),
      desc: t("feat3Desc"),
      bg: "bg-sky-50 text-sky-600 ring-1 ring-sky-200/70",
    },
    {
      icon: Smartphone,
      title: t("feat4Title"),
      desc: t("feat4Desc"),
      bg: "bg-[#F2EEFF] text-[#5B3CF5] ring-1 ring-[#5B3CF5]/20",
    },
  ];

  return (
    <section className="py-12 sm:py-20">
      <div className="mx-auto max-w-6xl px-3.5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-3xl lg:text-4xl">
            {t("whyTitle")}
          </h2>
          <p className="mt-2 text-xs text-slate-500 sm:text-base">
            {t("whySubtitle")}
          </p>
        </div>

        {/* 2x2 Bento Grid on Mobile, 4-Col on Desktop */}
        <div className="mt-7 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-5 lg:grid-cols-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="chic-card group flex flex-col rounded-[22px] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#5B3CF5]/30 sm:rounded-[26px] sm:p-6"
              >
                <div
                  className={`mb-3.5 flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-105 sm:mb-4 sm:h-12 sm:w-12 ${feat.bg}`}
                >
                  <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="text-[13px] leading-snug font-extrabold text-[#0B0E1D] sm:text-base">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-slate-500 sm:mt-2 sm:text-sm">
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Obsidian-Royal Tunisia 24 Governorates Bento Showcase */}
        <div className="boutiki-obsidian-surface mt-5 overflow-hidden rounded-[24px] p-5 text-white sm:mt-8 sm:rounded-[28px] sm:p-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3.5">
              <div className="boutiki-pro-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white sm:h-12 sm:w-12">
                <MapPin className="h-5 w-5 sm:h-6 sm:w-6" />
              </div>
              <div>
                <p className="text-sm font-extrabold text-white sm:text-lg">
                  {t("tunisiaHighlight")}
                </p>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/75 sm:text-sm">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {t("feat1Title")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {t("feat2Title")}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 text-[11px] font-bold text-white">
              {[
                "Tunis",
                "Ariana",
                "Sousse",
                "Sfax",
                "Nabeul",
                "Bizerte",
                "+18 Gouv.",
              ].map((city) => (
                <span
                  key={city}
                  className="rounded-full border border-white/14 bg-white/8 px-3 py-1 backdrop-blur-xs"
                >
                  {city}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
