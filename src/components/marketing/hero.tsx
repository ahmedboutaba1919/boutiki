import Link from "next/link";
import Image from "next/image";
import { useTranslations } from "next-intl";
import {
  ArrowRight,
  MessageCircle,
  BadgeCheck,
  Sparkles,
  Store,
  Plus,
  Heart,
  Star,
  ShieldCheck,
  Truck,
} from "lucide-react";

export function MarketingHero() {
  const t = useTranslations("landing");
  const tCommon = useTranslations("common");

  const previewItems = [
    {
      img: "/demo/panier-tresse.jpg",
      cat: "Artisanat",
      title: "Panier tressé main",
      price: "89.00 DT",
      oldPrice: "110.00 DT",
      discount: "-19%",
    },
    {
      img: "/demo/lampe-bois.jpg",
      cat: "Déco",
      title: "Lampe bois d'olivier",
      price: "129.00 DT",
      oldPrice: null,
      discount: null,
    },
    {
      img: "/demo/vase-decoratif.jpg",
      cat: "Céramique",
      title: "Vase Nabeul émaillé",
      price: "79.00 DT",
      oldPrice: null,
      discount: null,
    },
    {
      img: "/demo/tapis-tunisien.jpg",
      cat: "Tissage",
      title: "Tapis Mergoum pur",
      price: "159.00 DT",
      oldPrice: "189.00 DT",
      discount: "-16%",
    },
  ];

  return (
    <section className="boutiki-hero-bg relative overflow-hidden pt-5 pb-8 sm:pt-10 sm:pb-16 lg:pt-14 lg:pb-20">
      {/* Subtle architectural grid & ambient light */}
      <div
        aria-hidden="true"
        className="boutiki-subtle-grid pointer-events-none absolute inset-0 opacity-75 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 end-0 h-80 w-80 rounded-full bg-[#7C5CFF]/15 blur-3xl"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-8 px-3.5 sm:px-6 lg:grid-cols-12 lg:gap-12">
        {/* Left Column: Flagship Editorial Pitch */}
        <div className="flex min-w-0 flex-col items-start lg:col-span-6">
          {/* Luminous Announcement Pill */}
          <div className="mb-3.5 inline-flex max-w-full items-center gap-2 rounded-full border border-slate-200/90 bg-white/95 px-3.5 py-1 text-[11px] font-bold text-[#0B0E1D] shadow-2xs backdrop-blur-md sm:text-xs">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 animate-pulse" />
            <span className="truncate">{t("trialBadgeShort")}</span>
          </div>

          {/* Monumental High-Contrast Headline */}
          <h1 className="w-full text-[2rem] leading-[1.08] font-extrabold tracking-[-0.035em] text-[#0B0E1D] sm:text-5xl lg:text-[3.55rem] lg:leading-[1.06]">
            <span className="block">{t("heroTitle")}</span>
            <span className="bg-gradient-to-r from-[#5B3CF5] via-[#7C5CFF] to-[#9B4DFF] bg-clip-text text-transparent">
              {t("heroTitleAccent")}
            </span>
          </h1>

          <p className="mt-3.5 max-w-xl text-[13.5px] leading-relaxed text-slate-600 sm:text-base lg:text-[17px]">
            {t("heroSubtitle")}
          </p>

          {/* Luxury CTA Pair */}
          <div className="mt-5 flex w-full flex-col gap-2.5 sm:mt-7 sm:w-auto sm:flex-row sm:items-center sm:gap-3">
            <Link
              href="/register"
              className="boutiki-pro-gradient inline-flex h-12 w-full items-center justify-center gap-2 rounded-full px-6 text-sm font-extrabold text-white transition-all hover:-translate-y-0.5 active:scale-[0.98] sm:h-13 sm:w-auto sm:px-7 sm:text-[15px]"
            >
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              <span>{t("ctaPrimary")}</span>
              <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" />
            </Link>

            <Link
              href="/artisanat-aschi"
              className="inline-flex h-11.5 w-full items-center justify-center gap-2 rounded-full border border-slate-200/95 bg-white px-5 text-xs font-extrabold text-[#0B0E1D] shadow-2xs transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98] sm:h-13 sm:w-auto sm:px-6 sm:text-sm"
            >
              <Store className="h-4 w-4 shrink-0 text-[#5B3CF5]" />
              <span>{t("demoStoreCta")}</span>
            </Link>
          </div>

          {/* Social Proof Avatars & Rating */}
          <div className="mt-5 flex items-center gap-3 sm:mt-6">
            <div className="flex -space-x-2 rtl:space-x-reverse">
              {[
                { initials: "DP", bg: "bg-emerald-600" },
                { initials: "MA", bg: "bg-[#5B3CF5]" },
                { initials: "SK", bg: "bg-rose-500" },
                { initials: "YB", bg: "bg-amber-500" },
              ].map((av) => (
                <span
                  key={av.initials}
                  className={`flex h-7.5 w-7.5 items-center justify-center rounded-full border-2 border-white text-[10px] font-extrabold text-white shadow-2xs ${av.bg}`}
                >
                  {av.initials}
                </span>
              ))}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <div className="flex items-center text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <span className="text-[11px] font-extrabold text-[#0B0E1D]">
                  4.9/5
                </span>
              </div>
              <p className="truncate text-[11px] font-medium text-slate-500">
                {t("socialProofText")}
              </p>
            </div>
          </div>

          {/* 3 Architectural Metrics */}
          <div className="mt-5 grid w-full grid-cols-3 gap-2 sm:mt-7 sm:max-w-md sm:gap-3">
            <div className="chic-card rounded-2xl px-3 py-2.5">
              <p className="text-sm font-extrabold tracking-tight text-[#5B3CF5] sm:text-base">
                {t("metric1Value")}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
                {t("metric1Label")}
              </p>
            </div>
            <div className="chic-card rounded-2xl px-3 py-2.5">
              <p className="text-sm font-extrabold tracking-tight text-emerald-600 sm:text-base">
                {t("metric2Value")}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
                {t("metric2Label")}
              </p>
            </div>
            <div className="chic-card rounded-2xl px-3 py-2.5">
              <p className="text-sm font-extrabold tracking-tight text-[#0B0E1D] sm:text-base">
                {t("metric3Value")}
              </p>
              <p className="mt-0.5 truncate text-[10px] font-semibold text-slate-500 sm:text-xs">
                {t("metric3Label")}
              </p>
            </div>
          </div>

          {/* SMARTPHONE LIVE GALLERY STOREFRONT SHOWCASE */}
          <div className="chic-card mt-6 w-full overflow-hidden rounded-[26px] p-3 lg:hidden">
            {/* Live WhatsApp Order Pill */}
            <div className="boutiki-obsidian-surface flex items-center justify-between gap-2 rounded-2xl px-3 py-2.5 text-white">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
                  <MessageCircle className="h-4 w-4 fill-current" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-white">
                    {t("livePreviewOrder")}
                  </p>
                  <p className="truncate text-[10px] font-medium text-emerald-300">
                    ✓ {t("livePreviewSub")}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-white/12 px-2 py-0.5 text-[9.5px] font-extrabold text-white">
                COD
              </span>
            </div>

            {/* Store Header Strip */}
            <div className="mt-3 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className="flex h-7.5 w-7.5 items-center justify-center rounded-xl bg-[#5B3CF5] text-[10px] font-extrabold text-white shadow-2xs">
                  MA
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-extrabold text-[#0B0E1D]">
                      {t("livePreviewStore")}
                    </span>
                    <BadgeCheck className="h-3.5 w-3.5 text-sky-500" />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    boutiki.tn/artisanat-aschi
                  </p>
                </div>
              </div>
              <Link
                href="/artisanat-aschi"
                className="rounded-full bg-[#F2EEFF] px-2.5 py-1 text-[10.5px] font-extrabold text-[#5B3CF5]"
              >
                {tCommon("viewAll")} →
              </Link>
            </div>

            {/* 2 Signature Framed Gallery Product Cards */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {previewItems.slice(0, 2).map((item) => (
                <Link
                  key={item.title}
                  href="/artisanat-aschi"
                  className="boutiki-product-card group flex flex-col rounded-[18px] p-1.5"
                >
                  <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[12px] bg-[#F2F4F8]">
                    <Image
                      src={item.img}
                      alt={item.title}
                      fill
                      className="object-cover"
                      sizes="170px"
                    />
                    {item.discount && (
                      <span className="absolute start-1.5 top-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[8.5px] font-extrabold leading-none text-white">
                        {item.discount}
                      </span>
                    )}
                    <span className="absolute end-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 shadow-2xs backdrop-blur-xs">
                      <Heart className="h-3 w-3 text-slate-500" />
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between px-1 pt-1.5 pb-0.5">
                    <div>
                      <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-[#5B3CF5]">
                        {item.cat}
                      </p>
                      <p className="mt-0.5 truncate text-[11.5px] font-semibold text-[#0B0E1D]">
                        {item.title}
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-end justify-between gap-1">
                      <div>
                        {item.oldPrice && (
                          <p className="text-[9px] leading-none text-slate-400 line-through">
                            {item.oldPrice}
                          </p>
                        )}
                        <p className="mt-0.5 text-xs font-extrabold leading-none text-[#0B0E1D]">
                          {item.price}
                        </p>
                      </div>
                      <span className="boutiki-pro-gradient inline-flex h-6.5 w-6.5 items-center justify-center rounded-full text-white">
                        <Plus className="h-3 w-3 stroke-[2.75]" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Luxury 3D Titanium Smartphone Stage on Desktop */}
        <div className="relative mx-auto hidden w-full max-w-[390px] lg:col-span-6 lg:block">
          {/* Floating Live WhatsApp Order Card */}
          <div className="chic-glass-dock animate-boutiki-float absolute -end-8 top-8 z-20 flex items-center gap-2.5 rounded-2xl px-3.5 py-2.5 text-xs">
            <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-[#25D366] text-white shadow-xs">
              <MessageCircle className="h-4 w-4 fill-current" />
            </span>
            <div className="text-start">
              <p className="text-[11px] font-extrabold text-[#0B0E1D]">
                {t("livePreviewOrder")}
              </p>
              <p className="text-[10px] font-semibold text-emerald-600">
                ✓ {t("livePreviewSub")}
              </p>
            </div>
          </div>

          {/* Floating Verified Badge Bottom-Start */}
          <div className="boutiki-obsidian-surface absolute -start-8 bottom-16 z-20 rounded-2xl px-4 py-2.5 text-[11px] font-bold text-white">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="font-extrabold text-white">
                  {t("verifiedStoreBadge")}
                </p>
                <p className="text-[9.5px] text-white/70">
                  {t("fastDeliveryShort")} • COD
                </p>
              </div>
            </div>
          </div>

          {/* Titanium Smartphone Frame */}
          <div className="relative mx-auto rounded-[2.75rem] border-[6px] border-[#0B0E1D] bg-[#F7F8FC] p-2 shadow-[0_32px_70px_-14px_rgba(11,14,29,0.25)]">
            <div className="mx-auto mb-1.5 h-3.5 w-20 rounded-full bg-[#0B0E1D]" />

            <div className="overflow-hidden rounded-[2.1rem] bg-[#F7F8FC]">
              {/* Cover + Identity */}
              <div className="relative h-22 w-full">
                <Image
                  src="/demo/banner.jpg"
                  alt="Aperçu boutique Boutiki"
                  fill
                  className="object-cover"
                  sizes="370px"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B0E1D]/80 via-[#0B0E1D]/25 to-transparent" />
                <div className="absolute bottom-2.5 start-3 flex items-center gap-2 text-white">
                  <div className="flex h-8.5 w-8.5 items-center justify-center rounded-xl border border-white/60 bg-[#5B3CF5] text-[11px] font-extrabold shadow-xs">
                    MA
                  </div>
                  <div>
                    <p className="flex items-center gap-1 text-xs font-extrabold leading-tight">
                      <span>{t("livePreviewStore")}</span>
                      <BadgeCheck className="h-3.5 w-3.5 text-sky-400" />
                    </p>
                    <p className="text-[9.5px] text-white/80">{t("waTrust")}</p>
                  </div>
                </div>
              </div>

              {/* 4 Framed Gallery Product Cards inside Phone */}
              <div className="grid grid-cols-2 gap-2 p-2.5">
                {previewItems.map((item) => (
                  <Link
                    key={item.title}
                    href="/artisanat-aschi"
                    className="boutiki-product-card group flex flex-col rounded-[15px] p-1.5"
                  >
                    <div className="relative aspect-square w-full overflow-hidden rounded-[10px] bg-slate-100">
                      <Image
                        src={item.img}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="160px"
                      />
                      {item.discount && (
                        <span className="absolute start-1.5 top-1.5 rounded-full bg-rose-500 px-1.5 py-0.5 text-[8px] font-extrabold leading-none text-white">
                          {item.discount}
                        </span>
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-1 px-0.5 pt-1.5">
                      <div className="min-w-0">
                        <p className="truncate text-[10px] font-semibold text-[#0B0E1D]">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[10.5px] font-extrabold text-[#0B0E1D]">
                          {item.price}
                        </p>
                      </div>
                      <span className="boutiki-pro-gradient flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full text-white">
                        <Plus className="h-3 w-3 stroke-[2.75]" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              <div className="px-2.5 pb-2.5">
                <Link
                  href="/register"
                  className="boutiki-pro-gradient flex items-center justify-between rounded-2xl px-4 py-2.5 text-[11px] font-extrabold text-white"
                >
                  <span>{t("ctaPrimary")}</span>
                  <span className="rtl:rotate-180">→</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sleek Bottom Sectors & Capabilities Strip */}
      <div className="relative mx-auto mt-8 max-w-6xl px-3.5 sm:mt-14 sm:px-6">
        <div className="chic-card flex flex-col items-center justify-between gap-2.5 rounded-2xl px-4 py-3 text-center sm:flex-row sm:rounded-full sm:px-6">
          <span className="text-[11px] font-bold text-slate-500 sm:text-xs">
            {t("sectorsLabel")}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] font-extrabold text-[#0B0E1D] sm:text-xs">
            <span className="inline-flex items-center gap-1 text-emerald-700">
              <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
              {t("whatsappDirect")}
            </span>
            <span className="text-slate-300">•</span>
            <span className="inline-flex items-center gap-1">
              <Truck className="h-3.5 w-3.5 text-[#5B3CF5]" />
              {t("fastDeliveryShort")}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
