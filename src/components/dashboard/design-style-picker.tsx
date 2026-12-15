"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Compass,
  Cpu,
  Crown,
  Heart,
  LayoutGrid,
  LayoutTemplate,
  Sparkles,
} from "lucide-react";
import {
  getRecommendedDesignStylesForUniverse,
  getStoreUniverse,
  type StoreDesignStylePreset,
} from "@/lib/constants";
import type { StoreDesignStyle } from "@/types/database";

interface DesignStylePickerProps {
  value: StoreDesignStyle;
  onChange: (style: StoreDesignStyle) => void;
  themeUniverse: string;
  primaryColor: string;
  isAr?: boolean;
  compact?: boolean;
}

type LifestyleCategoryId =
  | "all"
  | "recommended"
  | "luxe_mode"
  | "beaute_zen"
  | "modulaire_tech"
  | "artisanat_gourmet";

const STYLE_TO_LIFESTYLE: Record<
  StoreDesignStyle,
  Exclude<LifestyleCategoryId, "all" | "recommended">
> = {
  luxe_maison: "luxe_mode",
  editorial_vogue: "luxe_mode",
  flagship_prestige: "luxe_mode",
  quiet_luxury: "luxe_mode",
  royal_palace: "luxe_mode",
  luxury_lookbook: "luxe_mode",
  minimal_chic: "luxe_mode",
  gallery_monochrome: "luxe_mode",

  clean_clinical: "beaute_zen",
  soft_beauty: "beaute_zen",
  apothecary_lab: "beaute_zen",
  nordic_glass: "beaute_zen",
  organic_botanic: "beaute_zen",
  japandi_calm: "beaute_zen",

  area_modular: "modulaire_tech",
  bento_studio: "modulaire_tech",
  headless_editorial: "modulaire_tech",
  kinetic_flagship: "modulaire_tech",
  swiss_grid: "modulaire_tech",
  cyber_modern: "modulaire_tech",
  street_drop: "modulaire_tech",

  medina_atelier: "artisanat_gourmet",
  mediterranean_resort: "artisanat_gourmet",
  gourmet_atelier: "artisanat_gourmet",
  boutique_pop: "artisanat_gourmet",
};

const LIFESTYLE_TABS: {
  id: LifestyleCategoryId;
  labelFr: string;
  labelAr: string;
  descFr: string;
  descAr: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "all",
    labelFr: "Tous",
    labelAr: "الكل",
    descFr: "Toutes les architectures & styles lifestyle disponibles",
    descAr: "جميع التصاميم والقوالب العصرية المتاحة لمتجرك",
    icon: LayoutGrid,
  },
  {
    id: "recommended",
    labelFr: "Recommandés",
    labelAr: "موصى به",
    descFr: "Styles parfaitement assortis à votre fond actuel",
    descAr: "تصاميم متناسقة تماماً مع خلفية متجرك المختارة",
    icon: Sparkles,
  },
  {
    id: "luxe_mode",
    labelFr: "Luxe & Mode",
    labelAr: "فخامة وموضة",
    descFr: "Éditorial magazine, quiet luxury, maisons de couture & bijoux",
    descAr: "تصاميم راقية للموضة، العطور الفاخرة والمجوهرات",
    icon: Crown,
  },
  {
    id: "beaute_zen",
    labelFr: "Beauté & Zen",
    labelAr: "تجميل وهدوء",
    descFr: "Clinique skincare, verre nordique, apothicaire & Japandi",
    descAr: "أسلوب ناعم ونقي للعناية بالبشرة، التجميل والديكور",
    icon: Heart,
  },
  {
    id: "modulaire_tech",
    labelFr: "Modulaire & Tech",
    labelAr: "موديلار وتقنية",
    descFr: "AREA pointillé, Bento moderne, Headless, grilles & streetwear",
    descAr: "تصاميم AREA المتقطعة، بينتو حديث، سنيكرز وتقنية",
    icon: Cpu,
  },
  {
    id: "artisanat_gourmet",
    labelFr: "Médina & Gourmet",
    labelAr: "حرف وحلويات",
    descFr: "Arches méditerranéennes, artisanat chaleureux & comptoirs gourmands",
    descAr: "أقواس متوسطية، صناعة تقليدية، قهوة وحلويات",
    icon: Compass,
  },
];

/**
 * Renders a real miniature architectural preview for each Design Style
 * dynamically tinted with the merchant's chosen boutique universe & accent color.
 */
function StyleMiniWireframe({
  style,
  themeUniverse,
  primaryColor,
}: {
  style: StoreDesignStylePreset;
  themeUniverse: string;
  primaryColor: string;
}) {
  const uni = getStoreUniverse(themeUniverse, "", primaryColor);
  const isDark = uni.mode === "dark";
  const isDashed = style.surfaceTreatment === "dashed";

  const surfaceBg =
    style.surfaceTreatment === "glass"
      ? isDark
        ? "rgba(255,255,255,0.12)"
        : "rgba(255,255,255,0.72)"
      : isDashed
        ? isDark
          ? "rgba(22,22,26,0.92)"
          : "#FFFFFF"
        : isDark
          ? "rgba(255,255,255,0.08)"
          : "rgba(255,255,255,0.95)";
  const mutedLine = isDark ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.22)";
  const strongLine = isDark ? "rgba(255,255,255,0.88)" : "rgba(15,23,42,0.82)";

  const cardShape =
    style.id === "medina_atelier" ||
    style.id === "royal_palace" ||
    style.id === "mediterranean_resort"
      ? "rounded-t-[14px] rounded-b-[4px]"
      : style.id === "editorial_vogue" ||
          style.id === "swiss_grid" ||
          style.id === "flagship_prestige"
        ? "rounded-none"
        : style.id === "minimal_chic" ||
            style.id === "gallery_monochrome" ||
            style.id === "apothecary_lab" ||
            style.id === "luxury_lookbook" ||
            style.id === "headless_editorial"
          ? "rounded-[4px]"
          : style.id === "soft_beauty" ||
              style.id === "nordic_glass" ||
              style.id === "bento_studio" ||
              style.id === "clean_clinical"
            ? "rounded-[12px]"
            : style.id === "organic_botanic" || style.id === "japandi_calm"
              ? "rounded-tl-[12px] rounded-br-[12px] rounded-tr-[4px] rounded-bl-[4px]"
              : style.id === "area_modular"
                ? "rounded-[8px]"
                : "rounded-[6px]";

  const btnShape =
    style.id === "editorial_vogue" ||
    style.id === "swiss_grid" ||
    style.id === "flagship_prestige"
      ? "rounded-none"
      : style.id === "minimal_chic" ||
          style.id === "cyber_modern" ||
          style.id === "street_drop" ||
          style.id === "apothecary_lab" ||
          style.id === "headless_editorial" ||
          style.id === "kinetic_flagship" ||
          style.id === "area_modular"
        ? "rounded-[3px]"
        : "rounded-full";

  const isCenteredHero =
    style.id === "minimal_chic" ||
    style.id === "editorial_vogue" ||
    style.id === "organic_botanic" ||
    style.id === "gallery_monochrome" ||
    style.id === "luxury_lookbook" ||
    style.id === "flagship_prestige" ||
    style.id === "quiet_luxury";

  const isCompactHero =
    style.id === "boutique_pop" ||
    style.id === "street_drop" ||
    style.id === "swiss_grid" ||
    style.id === "kinetic_flagship";

  const borderColor =
    style.surfaceTreatment === "gilded"
      ? `${primaryColor}88`
      : isDashed
        ? isDark
          ? "rgba(255,255,255,0.34)"
          : "rgba(15,23,42,0.28)"
        : uni.cardBorder;
  const borderStyleClass = isDashed ? "border-dashed" : "border-solid";

  return (
    <div
      className="relative flex h-28 w-full flex-col justify-between overflow-hidden p-2"
      style={{
        background: isDashed && !isDark ? "#F1F1F0" : uni.pageBg,
      }}
    >
      {/* Mini Header Bar */}
      <div className="flex items-center justify-between gap-1">
        <span
          className="h-2 w-10 rounded-full"
          style={{ background: strongLine }}
        />
        <div className="flex items-center gap-1">
          {isDashed && (
            <div className="flex items-center gap-0.5">
              <span
                className="h-2 w-2 rounded-full border border-dashed"
                style={{ borderColor }}
              />
              <span
                className="h-2 w-2 rounded-full border border-dashed"
                style={{ borderColor }}
              />
            </div>
          )}
          <span
            className="h-1.5 w-3 rounded-full"
            style={{ background: mutedLine }}
          />
          <span
            className={`h-2 w-4 ${btnShape}`}
            style={{ background: uni.buttonGradient }}
          />
        </div>
      </div>

      {/* Mini Hero Zone */}
      {isCenteredHero ? (
        <div
          className={`flex flex-col items-center justify-center border px-2 py-2 text-center ${borderStyleClass} ${
            style.id === "editorial_vogue" || style.id === "flagship_prestige"
              ? "rounded-none"
              : style.id === "organic_botanic"
                ? "rounded-tl-[14px] rounded-br-[14px] rounded-tr-[6px] rounded-bl-[6px]"
                : "rounded-[5px]"
          }`}
          style={{ background: uni.heroBg, borderColor }}
        >
          <span
            className="h-1.5 w-14 rounded-full"
            style={{ background: strongLine }}
          />
          <span
            className="mt-1 h-1 w-9 rounded-full"
            style={{ background: primaryColor }}
          />
          <span
            className={`mt-1.5 h-2 w-8 ${btnShape}`}
            style={{ background: uni.buttonGradient }}
          />
        </div>
      ) : isCompactHero ? (
        <div
          className={`flex items-center justify-between border px-2 py-1.5 ${borderStyleClass} ${
            style.id === "street_drop" ? "rounded-[5px]" : "rounded-[9px]"
          }`}
          style={{ background: uni.heroBg, borderColor }}
        >
          <div className="space-y-1">
            <span
              className="block h-1.5 w-12 rounded-full"
              style={{ background: strongLine }}
            />
            <span
              className="block h-1 w-8 rounded-full"
              style={{ background: primaryColor }}
            />
          </div>
          <span
            className={`px-1.5 py-0.5 text-[7px] font-black ${
              style.id === "swiss_grid"
                ? "rounded-none font-mono"
                : style.id === "street_drop"
                  ? "rounded-[3px]"
                  : "rounded-md"
            }`}
            style={{ background: uni.buttonGradient, color: uni.buttonText }}
          >
            {style.id === "swiss_grid"
              ? "01/PRO"
              : style.id === "street_drop"
                ? "DROP"
                : style.id === "kinetic_flagship"
                  ? "PRO"
                  : "-20%"}
          </span>
        </div>
      ) : (
        <div
          className={`flex items-center justify-between gap-1.5 border px-2 py-1.5 ${borderStyleClass} ${
            style.id === "soft_beauty" ||
            style.id === "nordic_glass" ||
            style.id === "bento_studio" ||
            style.id === "clean_clinical"
              ? "rounded-[14px]"
              : style.id === "cyber_modern" || style.id === "apothecary_lab"
                ? "rounded-[5px]"
                : "rounded-[9px]"
          }`}
          style={{
            background: isDashed && !isDark ? "#FFFFFF" : uni.heroBg,
            borderColor,
            boxShadow:
              style.surfaceTreatment === "gilded"
                ? `inset 0 0 0 1px ${primaryColor}44`
                : undefined,
          }}
        >
          <div className="space-y-1">
            <span
              className="block h-1 w-6 rounded-full"
              style={{ background: primaryColor }}
            />
            <span
              className="block h-1.5 w-11 rounded-full"
              style={{ background: strongLine }}
            />
            <span
              className={`block h-2 w-7 ${btnShape}`}
              style={{ background: uni.buttonGradient }}
            />
          </div>
          <div
            className={`h-8 w-8 shrink-0 border ${borderStyleClass} ${
              style.id === "medina_atelier" ||
              style.id === "royal_palace" ||
              style.id === "mediterranean_resort"
                ? "rounded-t-full rounded-b-[4px]"
                : style.id === "soft_beauty" ||
                    style.id === "gourmet_atelier" ||
                    style.id === "area_modular"
                  ? "rounded-full"
                  : style.id === "cyber_modern" || style.id === "apothecary_lab"
                    ? "rounded-[4px]"
                    : "rounded-[8px]"
            }`}
            style={{
              background: surfaceBg,
              borderColor: isDashed ? borderColor : primaryColor,
              boxShadow:
                style.id === "cyber_modern" ||
                style.id === "luxe_maison" ||
                style.id === "royal_palace"
                  ? `0 0 10px ${primaryColor}55`
                  : undefined,
            }}
          />
        </div>
      )}

      {/* Mini 3-Column Product Cards Row */}
      <div className="grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className={`flex flex-col gap-1 border p-1 ${borderStyleClass} ${cardShape}`}
            style={{
              background: surfaceBg,
              borderColor,
            }}
          >
            <div
              className={`h-4 w-full ${
                style.id === "medina_atelier" ||
                style.id === "royal_palace" ||
                style.id === "mediterranean_resort"
                  ? "rounded-t-[10px] rounded-b-[2px]"
                  : style.id === "editorial_vogue" ||
                      style.id === "swiss_grid" ||
                      style.id === "flagship_prestige"
                    ? "rounded-none"
                    : style.id === "soft_beauty" ||
                        style.id === "nordic_glass" ||
                        style.id === "bento_studio" ||
                        style.id === "clean_clinical"
                      ? "rounded-[8px]"
                      : "rounded-[3px]"
              }`}
              style={{
                background: isDark
                  ? "rgba(255,255,255,0.14)"
                  : "rgba(15,23,42,0.08)",
              }}
            />
            <span
              className={`h-1.5 w-full ${btnShape}`}
              style={{ background: uni.buttonGradient, opacity: 0.88 }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DesignStylePicker({
  value,
  onChange,
  themeUniverse,
  primaryColor,
  isAr = false,
  compact = false,
}: DesignStylePickerProps) {
  const [selectedLifestyle, setSelectedLifestyle] =
    useState<LifestyleCategoryId>("all");

  const orderedStyles = useMemo(
    () => getRecommendedDesignStylesForUniverse(themeUniverse),
    [themeUniverse]
  );

  const activeStyleMeta =
    orderedStyles.find((s) => s.id === value) || orderedStyles[0];
  const activeStyleGroup = STYLE_TO_LIFESTYLE[activeStyleMeta.id];

  const getTabCount = (tabId: LifestyleCategoryId) => {
    if (tabId === "all") return orderedStyles.length;
    if (tabId === "recommended") {
      return orderedStyles.filter((s) => s.recommended).length;
    }
    return orderedStyles.filter((s) => STYLE_TO_LIFESTYLE[s.id] === tabId)
      .length;
  };

  const visibleStyles = useMemo(() => {
    if (selectedLifestyle === "all") return orderedStyles;
    if (selectedLifestyle === "recommended") {
      return orderedStyles.filter((s) => s.recommended);
    }
    return orderedStyles.filter(
      (s) => STYLE_TO_LIFESTYLE[s.id] === selectedLifestyle
    );
  }, [orderedStyles, selectedLifestyle]);

  const activeTabMeta =
    LIFESTYLE_TABS.find((t) => t.id === selectedLifestyle) || LIFESTYLE_TABS[0];

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#F4F1FF] text-[#5B3CF5]">
            <LayoutTemplate className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-extrabold text-[#0B0E1D]">
                {isAr
                  ? `تصميم وأسلوب المتجر (${orderedStyles.length} قالب)`
                  : `Style Design & Lifestyle (${orderedStyles.length} architectures)`}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#121526] px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                {isAr ? activeStyleMeta.nameAr : activeStyleMeta.nameFr}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {isAr
                ? "اختر فئة التصميم المناسبة لنشاطك وشاهد التغيير مباشرة"
                : "Parcourez par univers lifestyle (Luxe, Beauté, AREA Modulaire, Tech, Médina)"}
            </p>
          </div>
        </div>
      </div>

      {/* Ordered Lifestyle Category Icon Tiles */}
      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
        {LIFESTYLE_TABS.map((tab) => {
          const Icon = tab.icon;
          const count = getTabCount(tab.id);
          const active = selectedLifestyle === tab.id;
          const containsActive = activeStyleGroup === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedLifestyle(tab.id)}
              className={`group relative flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-center transition-all cursor-pointer ${
                active
                  ? tab.id === "all"
                    ? "border-[#121526] bg-[#121526] text-white shadow-sm"
                    : "border-[#5B3CF5] bg-[#5B3CF5] text-white shadow-sm"
                  : containsActive
                    ? "border-[#5B3CF5]/45 bg-[#F6F3FF] text-[#5B3CF5]"
                    : "border-dashed border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white"
              }`}
            >
              {containsActive && !active && (
                <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#5B3CF5]" />
              )}
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  active
                    ? "border-white/25 bg-white/15 text-white"
                    : containsActive
                      ? "border-[#5B3CF5]/30 bg-white text-[#5B3CF5]"
                      : "border-slate-200 bg-white text-slate-700 group-hover:border-[#5B3CF5]/40 group-hover:text-[#5B3CF5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="max-w-full truncate text-[9.5px] font-extrabold leading-tight">
                {isAr ? tab.labelAr : tab.labelFr}
              </span>
              <span
                className={`text-[8.5px] font-bold leading-none ${
                  active
                    ? "text-white/75"
                    : containsActive
                      ? "text-[#5B3CF5]/75"
                      : "text-slate-400"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Category Subtitle Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/85 px-3 py-1.5 text-[10.5px] text-slate-600">
        <span className="truncate font-medium">
          {isAr ? activeTabMeta.descAr : activeTabMeta.descFr}
        </span>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-slate-700 ring-1 ring-slate-200/80">
          {visibleStyles.length} {isAr ? "قالب" : "styles"}
        </span>
      </div>

      {/* Style Cards Grid */}
      <div
        className={`mt-3 grid gap-2.5 ${
          compact
            ? "max-h-[340px] grid-cols-2 overflow-y-auto pe-1 sm:grid-cols-3"
            : "max-h-[460px] grid-cols-2 overflow-y-auto pe-1 sm:grid-cols-3"
        }`}
      >
        {visibleStyles.map((style) => {
          const active = value === style.id;
          const groupKey = STYLE_TO_LIFESTYLE[style.id];
          const groupTab = LIFESTYLE_TABS.find((t) => t.id === groupKey);
          const GroupIcon = groupTab?.icon || LayoutTemplate;

          return (
            <button
              key={style.id}
              type="button"
              onClick={() => onChange(style.id)}
              className={`group relative flex flex-col overflow-hidden rounded-2xl border text-start transition-all cursor-pointer ${
                active
                  ? "border-[#5B3CF5] bg-white shadow-md ring-2 ring-[#5B3CF5]/25 scale-[1.01]"
                  : "border-slate-200/90 bg-white hover:border-slate-300 hover:shadow-xs"
              }`}
            >
              <div className="relative w-full overflow-hidden">
                <StyleMiniWireframe
                  style={style}
                  themeUniverse={themeUniverse}
                  primaryColor={primaryColor}
                />

                {style.recommended && (
                  <span className="absolute start-1.5 top-1.5 rounded-full bg-[#121526]/85 px-2 py-0.5 text-[8.5px] font-extrabold text-amber-300 shadow-xs backdrop-blur-md">
                    ★ {isAr ? "موصى به" : "Recommandé"}
                  </span>
                )}

                {active && (
                  <span className="absolute end-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5B3CF5] text-white shadow-sm">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col justify-between p-2.5">
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-extrabold text-[#0B0E1D]">
                      {isAr ? style.nameAr : style.nameFr}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[10px] leading-snug text-slate-500">
                      {isAr ? style.taglineAr : style.taglineFr}
                    </p>
                  </div>
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500"
                    title={groupTab?.labelFr}
                  >
                    <GroupIcon className="h-2.5 w-2.5" />
                  </span>
                </div>

                <p className="mt-2 truncate border-t border-slate-100 pt-1.5 text-[9.5px] font-bold text-[#5B3CF5]">
                  {isAr ? style.categoriesAr : style.categoriesFr}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
