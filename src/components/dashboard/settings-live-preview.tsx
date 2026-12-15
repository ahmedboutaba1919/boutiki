"use client";

import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Clock,
  HelpCircle,
  MapPin,
  Monitor,
  Phone,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Star,
  Store as StoreIcon,
  Truck,
} from "lucide-react";
import {
  getStoreDesignStyle,
  getStorePatternClass,
  getStoreUniverse,
  resolveStoreCustomization,
  resolveStoreTypography,
} from "@/lib/constants";
import { formatPrice, getInitials } from "@/lib/utils";
import type { Category, Product, Store } from "@/types/database";

interface SettingsLivePreviewProps {
  draftStore: Pick<
    Store,
    | "name"
    | "slug"
    | "description"
    | "description_ar"
    | "logo_url"
    | "banner_url"
    | "primary_color"
    | "theme_universe"
    | "free_delivery_threshold"
    | "customization"
  >;
  activeTab: string;
  categories?: Category[];
  products?: Product[];
}

export function SettingsLivePreview({
  draftStore,
  activeTab,
  categories = [],
  products = [],
}: SettingsLivePreviewProps) {
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const [previewLang, setPreviewLang] = useState<"fr" | "ar">("fr");
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const previewIsAr = previewLang === "ar";
  const custom = resolveStoreCustomization(draftStore);
  const uni = getStoreUniverse(
    draftStore.theme_universe,
    draftStore.name,
    draftStore.primary_color
  );
  const style = getStoreDesignStyle(
    custom.design_style,
    draftStore.theme_universe
  );
  const isDark = uni.mode === "dark";
  const accent = draftStore.primary_color || uni.defaultAccent;
  const heroDark = isDark || Boolean(draftStore.banner_url);
  const heroPatternClass = getStorePatternClass(uni.pattern, heroDark);

  const typo = resolveStoreTypography(custom, previewIsAr, {
    titleColor: uni.textPrimary,
    heroTitleColor: heroDark ? "#FFFFFF" : uni.textPrimary,
    accentColor: accent,
    bodyColor: uni.textMuted,
    heroBodyColor: heroDark ? "rgba(255,255,255,0.78)" : uni.textMuted,
    priceColor: uni.textPrimary,
    buttonTextColor: uni.buttonText,
  });

  // Smoothly scroll preview to the section corresponding to the active Settings tab
  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const sectionMap: Record<string, string> = {
      identity: "prev-hero",
      typography: "prev-hero",
      hero: "prev-top",
      flash_trust: "prev-trust",
      catalog_spotlight: "prev-catalog",
      reviews_faq: "prev-reviews",
      contacts: "prev-footer",
    };
    const targetId = sectionMap[activeTab];
    if (!targetId) return;
    if (targetId === "prev-top") {
      container.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const el = container.querySelector<HTMLElement>(`[data-prev="${targetId}"]`);
    if (el) {
      container.scrollTo({
        top: Math.max(0, el.offsetTop - 14),
        behavior: "smooth",
      });
    }
  }, [activeTab]);

  const cardSurfaceStyle: React.CSSProperties = {
    background:
      style.surfaceTreatment === "glass"
        ? isDark
          ? "rgba(255,255,255,0.07)"
          : "rgba(255,255,255,0.72)"
        : style.surfaceTreatment === "dashed"
          ? isDark
            ? "rgba(22,22,26,0.92)"
            : "#FFFFFF"
          : uni.cardBg,
    borderColor:
      style.surfaceTreatment === "gilded"
        ? `${accent}66`
        : style.surfaceTreatment === "dashed"
          ? isDark
            ? "rgba(255,255,255,0.22)"
            : "rgba(15,23,42,0.2)"
          : uni.cardBorder,
    borderStyle: style.surfaceTreatment === "dashed" ? "dashed" : "solid",
    boxShadow:
      style.surfaceTreatment === "gilded"
        ? `inset 0 0 0 1px ${accent}28, 0 10px 24px -12px rgba(0,0,0,0.28)`
        : undefined,
  };

  const sampleProducts =
    products.length > 0
      ? products.slice(0, 4).map((p) => ({
          id: p.id,
          name: previewIsAr && p.name_ar ? p.name_ar : p.name,
          price: p.price,
          oldPrice: p.compare_at_price || Math.round(p.price * 1.25),
          img: p.images?.[0]?.url || null,
          badge: p.badge_text || (previewIsAr ? "★ مميز" : "★ Top"),
        }))
      : previewIsAr
        ? [
            {
              id: "s1",
              name: `تشكيلة ${draftStore.name || "المتجر"} الفاخرة`,
              price: 89,
              oldPrice: 115,
              img: null,
              badge: "جديد",
            },
            {
              id: "s2",
              name: "إصدار حصري فاخر",
              price: 129,
              oldPrice: 159,
              img: null,
              badge: "الأكثر مبيعاً",
            },
            {
              id: "s3",
              name: "طقم هدية مميز",
              price: 149,
              oldPrice: 185,
              img: null,
              badge: "-20%",
            },
            {
              id: "s4",
              name: "اختيار الورشة",
              price: 75,
              oldPrice: 95,
              img: null,
              badge: "★ مميز",
            },
          ]
        : [
            {
              id: "s1",
              name: `${draftStore.name || "Collection"} Signature`,
              price: 89,
              oldPrice: 115,
              img: null,
              badge: "NOUVEAU",
            },
            {
              id: "s2",
              name: "Édition Prestige",
              price: 129,
              oldPrice: 159,
              img: null,
              badge: "BESTSELLER",
            },
            {
              id: "s3",
              name: "Coffret Exclusif",
              price: 149,
              oldPrice: 185,
              img: null,
              badge: "-20%",
            },
            {
              id: "s4",
              name: "Sélection Atelier",
              price: 75,
              oldPrice: 95,
              img: null,
              badge: "★ TOP",
            },
          ];

  const displayCats =
    categories.length > 0
      ? categories
          .slice(0, 5)
          .map((c) => (previewIsAr && c.name_ar ? c.name_ar : c.name))
      : uni.defaultCategories
          .slice(0, 5)
          .map((c) => (previewIsAr ? c.ar : c.fr));

  const previewReviews = (custom.testimonials || []).slice(0, 2);
  const previewFaqs = (custom.faqs || []).slice(0, 2);

  const heroTitleSize = `${Math.round(16 * typo.headingScale * 10) / 10}px`;
  const sectionTitleSize = `${Math.round(13.5 * typo.headingScale * 10) / 10}px`;
  const bodySize = `${Math.round(9 * typo.bodyScale * 10) / 10}px`;
  const cardTitleSize = `${Math.round(9.5 * typo.bodyScale * 10) / 10}px`;

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-[#0F111A] shadow-2xl">
      {/* Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#151824] px-3.5 py-2.5 text-white">
        <div className="flex min-w-0 items-center gap-2">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-extrabold">
              Aperçu en temps réel
            </p>
            <p className="truncate text-[9.5px] text-white/60">
              {previewIsAr ? typo.arabicFont.name : typo.latinFont.name} •{" "}
              {style.nameFr}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* FR / AR Live Language Preview Toggle */}
          <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setPreviewLang("fr")}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                previewLang === "fr"
                  ? "bg-[#5B3CF5] text-white"
                  : "text-white/70 hover:text-white"
              }`}
            >
              FR
            </button>
            <button
              type="button"
              onClick={() => setPreviewLang("ar")}
              className={`rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                previewLang === "ar"
                  ? "bg-[#5B3CF5] text-white"
                  : "text-white/70 hover:text-white"
              }`}
            >
              عربي
            </button>
          </div>

          {/* Mobile / Web Toggle */}
          <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-0.5">
            <button
              type="button"
              onClick={() => setDevice("mobile")}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                device === "mobile"
                  ? "bg-white text-[#121526]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Smartphone className="h-3 w-3" />
              <span>Mobile</span>
            </button>
            <button
              type="button"
              onClick={() => setDevice("desktop")}
              className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                device === "desktop"
                  ? "bg-white text-[#121526]"
                  : "text-white/70 hover:text-white"
              }`}
            >
              <Monitor className="h-3 w-3" />
              <span>Web</span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Device Frame */}
      <div className="flex justify-center bg-gradient-to-b from-[#11131D] to-[#0B0D14] p-3">
        <div
          dir={previewIsAr ? "rtl" : "ltr"}
          className={`flex flex-col overflow-hidden border-[3px] border-white/15 shadow-2xl transition-all duration-300 ${
            device === "mobile"
              ? "w-full max-w-[330px] rounded-[28px]"
              : "w-full rounded-2xl"
          }`}
          style={{
            background: uni.pageBg,
            color: typo.titleColor,
            fontFamily: typo.fontFamily,
            fontWeight: typo.bodyFontWeight,
          }}
        >
          {/* Fake Browser / Phone Address Strip */}
          <div
            dir="ltr"
            className="flex items-center justify-between border-b border-black/10 bg-black/25 px-3 py-1.5 text-[9px] font-bold text-white/75 backdrop-blur-md"
          >
            <span className="truncate">
              boutiki.tn/{draftStore.slug || "ma-boutique"}
            </span>
            <span className="shrink-0 rounded-full bg-white/15 px-1.5 py-0.5 text-[8px]">
              {previewIsAr ? "LIVE • عربي" : "LIVE • FR"}
            </span>
          </div>

          {/* Scrollable Real-Time Storefront Canvas */}
          <div
            ref={scrollRef}
            className="max-h-[540px] overflow-y-auto scroll-smooth"
          >
            {/* 1. Announcement Bar */}
            {custom.show_announcement && (
              <div
                className="flex items-center justify-between px-2.5 py-1 text-[8.5px] font-extrabold"
                style={{
                  background: uni.buttonGradient,
                  color: typo.buttonTextColor,
                }}
              >
                <span className="truncate">
                  {previewIsAr
                    ? custom.announcement_text_ar
                    : custom.announcement_text_fr}
                </span>
                <span className="hidden shrink-0 sm:inline">
                  {previewIsAr
                    ? custom.announcement_right_ar
                    : custom.announcement_right_fr}
                </span>
              </div>
            )}

            {/* 2. Store Header */}
            <div
              className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b px-3 py-2 backdrop-blur-xl"
              style={{
                borderColor: uni.cardBorder,
                backgroundColor: isDark
                  ? "rgba(12,11,10,0.82)"
                  : "rgba(255,255,255,0.86)",
              }}
            >
              <div className="flex min-w-0 items-center gap-2">
                {draftStore.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={draftStore.logo_url}
                    alt="Logo"
                    className="h-7 w-7 shrink-0 rounded-lg object-cover ring-1"
                    style={{ borderColor: accent }}
                  />
                ) : (
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold"
                    style={{
                      background: uni.buttonGradient,
                      color: typo.buttonTextColor,
                    }}
                  >
                    {getInitials(draftStore.name || "BK")}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <span
                      className="truncate text-[11px]"
                      style={{
                        ...typo.headingStyleProps,
                        color: typo.titleColor,
                      }}
                    >
                      {draftStore.name || "Ma Boutique"}
                    </span>
                    <BadgeCheck
                      className="h-3 w-3 shrink-0"
                      style={{ color: typo.accentTextColor }}
                    />
                  </div>
                  <p
                    className="truncate text-[8px]"
                    style={{ color: typo.bodyTextColor }}
                  >
                    {previewIsAr
                      ? draftStore.description_ar ||
                        "الأناقة والجودة في كل تفصيل"
                      : draftStore.description ||
                        "L'élégance en chaque détail"}
                  </p>
                </div>
              </div>

              <span
                className={`flex h-6 shrink-0 items-center gap-1 px-2 text-[8.5px] font-extrabold ${style.heroCtaClass}`}
                style={{
                  background: uni.buttonGradient,
                  color: typo.buttonTextColor,
                }}
              >
                <ShoppingBag className="h-2.5 w-2.5" />
                <span>{previewIsAr ? "السلة" : "Panier"}</span>
              </span>
            </div>

            {/* 3. Hero Section */}
            {custom.show_hero && (
              <div
                data-prev="prev-hero"
                className="relative overflow-hidden border-b px-3 py-4"
                style={{
                  background: uni.heroBg,
                  borderColor: uni.cardBorder,
                  color: typo.heroTitleColor,
                }}
              >
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 opacity-85 ${heroPatternClass}`}
                />
                {draftStore.banner_url && (
                  <div className="pointer-events-none absolute inset-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={draftStore.banner_url}
                      alt="Bannière"
                      className="h-full w-full object-cover opacity-40"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/35" />
                  </div>
                )}

                <div
                  className={`relative z-10 flex gap-3 ${
                    custom.hero_layout === "centered"
                      ? "flex-col items-center text-center"
                      : custom.hero_layout === "compact"
                        ? "flex-col items-start"
                        : "items-center justify-between"
                  }`}
                >
                  <div
                    className={`min-w-0 ${
                      custom.hero_layout === "split" ? "flex-1" : "w-full"
                    }`}
                  >
                    <p
                      className="text-[8px] font-extrabold uppercase tracking-[0.18em]"
                      style={{ color: typo.accentTextColor }}
                    >
                      {previewIsAr ? custom.hero_badge_ar : custom.hero_badge_fr}
                    </p>
                    <h3
                      className="mt-1 leading-tight"
                      style={{
                        ...typo.headingStyleProps,
                        fontSize: heroTitleSize,
                        color: typo.heroTitleColor,
                      }}
                    >
                      {previewIsAr ? custom.hero_title_ar : custom.hero_title_fr}{" "}
                      <span style={{ color: typo.accentTextColor }}>
                        {previewIsAr
                          ? custom.hero_accent_ar
                          : custom.hero_accent_fr}
                      </span>
                    </h3>
                    <p
                      className="mt-1 line-clamp-2 leading-relaxed"
                      style={{
                        fontSize: bodySize,
                        color: typo.heroBodyColor,
                      }}
                    >
                      {previewIsAr
                        ? custom.hero_subtitle_ar
                        : custom.hero_subtitle_fr}
                    </p>
                    <span
                      className={`mt-2.5 inline-flex h-7 items-center px-3 text-[9px] font-extrabold shadow-sm ${style.heroCtaClass}`}
                      style={{
                        background: uni.buttonGradient,
                        color: typo.buttonTextColor,
                      }}
                    >
                      {previewIsAr ? custom.hero_cta_ar : custom.hero_cta_fr}
                    </span>
                  </div>

                  {custom.hero_layout === "split" && (
                    <div
                      className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center overflow-hidden border p-1.5 backdrop-blur-md ${style.heroFrameClass}`}
                      style={{
                        background: heroDark
                          ? "rgba(20,18,16,0.68)"
                          : "rgba(255,255,255,0.88)",
                        borderColor:
                          style.surfaceTreatment === "gilded"
                            ? accent
                            : uni.cardBorder,
                      }}
                    >
                      {sampleProducts[0]?.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={sampleProducts[0].img}
                          alt="Hero"
                          className={`h-full w-full object-cover ${style.heroImgClass}`}
                        />
                      ) : (
                        <Sparkles
                          className="h-6 w-6"
                          style={{ color: typo.accentTextColor }}
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 4. Trust Pillars */}
            {custom.show_trust_pillars && (
              <div data-prev="prev-trust" className="px-2.5 pt-2.5">
                <div
                  className={`grid grid-cols-2 gap-1.5 border p-1.5 backdrop-blur-md ${style.trustCapsuleClass}`}
                  style={cardSurfaceStyle}
                >
                  {(custom.trust_pillars || []).slice(0, 4).map((p, i) => (
                    <div
                      key={p.id || i}
                      className="flex items-center gap-1.5 rounded-lg px-1.5 py-1"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.04)"
                          : "rgba(15,23,42,0.03)",
                      }}
                    >
                      <span
                        className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md"
                        style={{
                          backgroundColor: `${accent}22`,
                          color: typo.accentTextColor,
                        }}
                      >
                        {p.icon === "truck" ? (
                          <Truck className="h-3 w-3" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p
                          className="truncate text-[8.5px] font-extrabold"
                          style={{ color: typo.titleColor }}
                        >
                          {previewIsAr ? p.title_ar : p.title_fr}
                        </p>
                        <p
                          className="truncate text-[7.5px]"
                          style={{ color: typo.bodyTextColor }}
                        >
                          {previewIsAr ? p.sub_ar : p.sub_fr}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Flash Sale Banner */}
            {custom.show_flash_sale && (
              <div className="px-2.5 pt-2.5">
                <div
                  className="flex items-center justify-between gap-2 rounded-xl border p-2"
                  style={{
                    borderColor: accent,
                    background: isDark
                      ? "rgba(225,29,72,0.16)"
                      : "rgba(255,241,242,0.92)",
                  }}
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[8px] font-black"
                      style={{
                        background: uni.buttonGradient,
                        color: typo.buttonTextColor,
                      }}
                    >
                      {custom.flash_discount_label || "-20%"}
                    </span>
                    <div className="min-w-0">
                      <p
                        className="truncate text-[9.5px] font-extrabold"
                        style={{ color: typo.titleColor }}
                      >
                        {previewIsAr
                          ? custom.flash_title_ar
                          : custom.flash_title_fr}
                      </p>
                      <p
                        className="truncate text-[8px]"
                        style={{ color: typo.bodyTextColor }}
                      >
                        {previewIsAr
                          ? custom.flash_subtitle_ar
                          : custom.flash_subtitle_fr}
                      </p>
                    </div>
                  </div>
                  {custom.flash_promo_code && (
                    <span
                      className="shrink-0 rounded-md border border-dashed px-1.5 py-0.5 text-[8px] font-black"
                      style={{
                        borderColor: accent,
                        color: typo.accentTextColor,
                      }}
                    >
                      {custom.flash_promo_code}
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* 6. Categories + Product Cards Grid */}
            <div data-prev="prev-catalog" className="px-2.5 pt-3">
              <p
                className="text-[8px] font-extrabold uppercase tracking-[0.2em]"
                style={{ color: typo.bodyTextColor }}
              >
                {previewIsAr
                  ? custom.category_label_ar
                  : custom.category_label_fr}
              </p>
              <h4
                style={{
                  ...typo.headingStyleProps,
                  fontSize: sectionTitleSize,
                  color: typo.titleColor,
                }}
              >
                {previewIsAr
                  ? custom.category_heading_ar
                  : custom.category_heading_fr}
              </h4>

              <div className="no-scrollbar mt-1.5 flex items-center gap-1 overflow-x-auto pb-1">
                {displayCats.map((cat, idx) => (
                  <span
                    key={`${cat}-${idx}`}
                    className={`shrink-0 border px-2 py-0.5 text-[8.5px] font-bold ${style.catChipClass}`}
                    style={
                      idx === 0
                        ? {
                            background: uni.buttonGradient,
                            color: typo.buttonTextColor,
                            borderColor: "transparent",
                          }
                        : { ...cardSurfaceStyle, color: typo.titleColor }
                    }
                  >
                    {cat}
                  </span>
                ))}
              </div>

              <div
                className={`mt-2 grid gap-2 ${
                  device === "desktop" && (custom.grid_columns_desktop || 4) >= 4
                    ? "grid-cols-4"
                    : device === "desktop"
                      ? "grid-cols-3"
                      : "grid-cols-2"
                }`}
              >
                {sampleProducts.map((prod) => (
                  <div
                    key={prod.id}
                    className={`flex flex-col justify-between overflow-hidden border p-1.5 backdrop-blur-md ${style.cardRadiusClass}`}
                    style={cardSurfaceStyle}
                  >
                    <div
                      className={`relative aspect-square w-full overflow-hidden bg-black/10 ${style.cardImgClass}`}
                    >
                      {prod.img ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={prod.img}
                          alt={prod.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center opacity-30">
                          <StoreIcon className="h-5 w-5" />
                        </div>
                      )}
                      <span
                        className={`absolute start-1 top-1 px-1.5 py-0.5 text-[7px] font-extrabold ${style.badgeShapeClass}`}
                        style={{
                          background: uni.buttonGradient,
                          color: typo.buttonTextColor,
                        }}
                      >
                        {prod.badge}
                      </span>
                    </div>

                    <div className="pt-1.5">
                      {custom.show_product_ratings && (
                        <div className="flex items-center gap-0.5 text-[7.5px]">
                          <Star
                            className="h-2 w-2 fill-current"
                            style={{ color: typo.accentTextColor }}
                          />
                          <span
                            className="font-extrabold"
                            style={{ color: typo.accentTextColor }}
                          >
                            4.9
                          </span>
                        </div>
                      )}
                      <p
                        className="mt-0.5 truncate font-bold"
                        style={{
                          fontSize: cardTitleSize,
                          color: typo.titleColor,
                        }}
                      >
                        {prod.name}
                      </p>
                      <div
                        className="mt-1.5 border-t pt-1"
                        style={{ borderColor: uni.cardBorder }}
                      >
                        <div className="flex items-baseline justify-between gap-1">
                          <span
                            className="text-[10px] font-black"
                            style={{ color: typo.priceColor }}
                          >
                            {formatPrice(prod.price, previewLang)}
                          </span>
                          <span
                            className="text-[7.5px] line-through opacity-55"
                            style={{ color: typo.bodyTextColor }}
                          >
                            {formatPrice(prod.oldPrice, previewLang)}
                          </span>
                        </div>
                        <div
                          className={`mt-1.5 flex h-6 w-full items-center justify-center gap-1 text-[8px] font-extrabold ${style.cardCtaClass}`}
                          style={{
                            background: uni.buttonGradient,
                            color: typo.buttonTextColor,
                          }}
                        >
                          <ShoppingCart className="h-2.5 w-2.5" />
                          <span className="truncate">
                            {previewIsAr
                              ? custom.card_cta_ar || "أطلب الآن"
                              : custom.card_cta_fr || "Commander"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Spotlight Editorial Card */}
              {custom.show_spotlight && (
                <div
                  className={`mt-2.5 flex items-center justify-between gap-2 border p-3 ${style.cardRadiusClass}`}
                  style={{
                    background: isDark
                      ? uni.heroBg
                      : "linear-gradient(135deg,#131522 0%,#231F38 100%)",
                    borderColor: uni.cardBorder,
                    color: "#FAF6EE",
                  }}
                >
                  <div className="min-w-0">
                    <p
                      className="text-[7.5px] font-extrabold uppercase tracking-[0.2em]"
                      style={{ color: typo.accentTextColor }}
                    >
                      {custom.spotlight_badge_fr}
                    </p>
                    <p
                      className="truncate text-xs text-white"
                      style={typo.headingStyleProps}
                    >
                      {previewIsAr
                        ? custom.spotlight_title_ar
                        : custom.spotlight_title_fr}
                    </p>
                    <p
                      className="truncate text-white/70"
                      style={{ fontSize: bodySize }}
                    >
                      {previewIsAr
                        ? custom.spotlight_sub_ar
                        : custom.spotlight_sub_fr}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2.5 py-1 text-[8px] font-extrabold ${style.heroCtaClass}`}
                    style={{
                      background: uni.buttonGradient,
                      color: typo.buttonTextColor,
                    }}
                  >
                    {previewIsAr
                      ? custom.spotlight_cta_ar
                      : custom.spotlight_cta_fr}
                  </span>
                </div>
              )}
            </div>

            {/* 7. Customer Reviews & FAQ */}
            {(custom.show_testimonials || custom.show_faq) && (
              <div data-prev="prev-reviews" className="space-y-2.5 px-2.5 pt-3">
                {custom.show_testimonials && previewReviews.length > 0 && (
                  <div>
                    <p
                      className="mb-1 text-[10px]"
                      style={{
                        ...typo.headingStyleProps,
                        color: typo.titleColor,
                      }}
                    >
                      {previewIsAr
                        ? custom.testimonials_title_ar
                        : custom.testimonials_title_fr}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {previewReviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-xl border p-2"
                          style={cardSurfaceStyle}
                        >
                          <div className="flex items-center gap-0.5 text-amber-400">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            <span className="text-[8px] font-extrabold">
                              {rev.rating}.0
                            </span>
                          </div>
                          <p
                            className="mt-1 line-clamp-2 leading-snug"
                            style={{
                              fontSize: bodySize,
                              color: typo.bodyTextColor,
                            }}
                          >
                            &ldquo;
                            {previewIsAr ? rev.comment_ar : rev.comment_fr}
                            &rdquo;
                          </p>
                          <p
                            className="mt-1 truncate text-[8px] font-extrabold"
                            style={{ color: typo.titleColor }}
                          >
                            {rev.customer_name}
                            {rev.city ? ` • ${rev.city}` : ""}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {custom.show_faq && previewFaqs.length > 0 && (
                  <div>
                    <p
                      className="mb-1 flex items-center gap-1 text-[10px]"
                      style={{
                        ...typo.headingStyleProps,
                        color: typo.titleColor,
                      }}
                    >
                      <HelpCircle
                        className="h-3 w-3"
                        style={{ color: typo.accentTextColor }}
                      />
                      <span>
                        {previewIsAr ? custom.faq_title_ar : custom.faq_title_fr}
                      </span>
                    </p>
                    <div className="space-y-1">
                      {previewFaqs.map((f) => (
                        <div
                          key={f.id}
                          className="rounded-lg border px-2 py-1.5"
                          style={cardSurfaceStyle}
                        >
                          <p
                            className="truncate text-[8.5px] font-extrabold"
                            style={{ color: typo.titleColor }}
                          >
                            {previewIsAr ? f.question_ar : f.question_fr}
                          </p>
                          <p
                            className="mt-0.5 line-clamp-1 text-[7.5px]"
                            style={{ color: typo.bodyTextColor }}
                          >
                            {previewIsAr ? f.answer_ar : f.answer_fr}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 8. Footer & Contact Info */}
            <div
              data-prev="prev-footer"
              className="mt-3 border-t px-3 py-3 text-[8.5px]"
              style={{
                borderColor: uni.cardBorder,
                backgroundColor: isDark
                  ? "rgba(0,0,0,0.35)"
                  : "rgba(15,23,42,0.03)",
              }}
            >
              <div
                className="flex flex-wrap items-center gap-2"
                style={{ color: typo.bodyTextColor }}
              >
                {(previewIsAr
                  ? custom.opening_hours_ar
                  : custom.opening_hours_fr) && (
                  <span className="inline-flex items-center gap-1">
                    <Clock
                      className="h-2.5 w-2.5"
                      style={{ color: typo.accentTextColor }}
                    />
                    {previewIsAr
                      ? custom.opening_hours_ar
                      : custom.opening_hours_fr}
                  </span>
                )}
                {custom.phone_contact && (
                  <span className="inline-flex items-center gap-1">
                    <Phone
                      className="h-2.5 w-2.5"
                      style={{ color: typo.accentTextColor }}
                    />
                    {custom.phone_contact}
                  </span>
                )}
                {custom.physical_address && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin
                      className="h-2.5 w-2.5"
                      style={{ color: typo.accentTextColor }}
                    />
                    {custom.physical_address}
                  </span>
                )}
              </div>
              {(previewIsAr
                ? custom.return_policy_ar
                : custom.return_policy_fr) && (
                <p
                  className="mt-1 text-[8px]"
                  style={{ color: typo.bodyTextColor }}
                >
                  {previewIsAr
                    ? custom.return_policy_ar
                    : custom.return_policy_fr}
                </p>
              )}
              <p
                className="mt-1.5 text-[8px] font-bold opacity-80"
                style={{ color: typo.titleColor }}
              >
                {previewIsAr ? custom.footer_note_ar : custom.footer_note_fr}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
