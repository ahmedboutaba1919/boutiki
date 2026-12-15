"use client";

import { useMemo, useState } from "react";
import {
  Baby,
  Check,
  Cpu,
  Flame,
  Gem,
  Heart,
  Home,
  LayoutGrid,
  Leaf,
  Moon,
  Palette,
  Shirt,
  Sparkles,
  Sun,
} from "lucide-react";
import {
  STORE_BACKGROUND_CATEGORIES,
  STORE_UNIVERSE_PRESETS,
  getStorePatternClass,
  getStoreUniverse,
  getUniverseCategoryGroup,
  getUniversesByCategory,
  type StoreBackgroundCategoryId,
} from "@/lib/constants";

interface BackgroundUniversePickerProps {
  value: string;
  onChange: (universeId: string) => void;
  isAr?: boolean;
  compact?: boolean;
  title?: string;
}

const CATEGORY_ICON_MAP: Record<
  StoreBackgroundCategoryId,
  React.ComponentType<{ className?: string }>
> = {
  parfum: Flame,
  beaute: Heart,
  mode: Shirt,
  bijoux: Gem,
  maison_deco: Home,
  tech_street: Cpu,
  bio_gourmet: Leaf,
  bebe_multi: Baby,
};

const CATEGORY_SHORT_LABEL_FR: Record<StoreBackgroundCategoryId, string> = {
  parfum: "Parfumerie",
  beaute: "Beauté",
  mode: "Mode",
  bijoux: "Bijoux",
  maison_deco: "Maison",
  tech_street: "Tech & Street",
  bio_gourmet: "Bio & Café",
  bebe_multi: "Bébé & Multi",
};

export function BackgroundUniversePicker({
  value,
  onChange,
  isAr = false,
  compact = false,
  title,
}: BackgroundUniversePickerProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    StoreBackgroundCategoryId | "all"
  >("all");
  const [modeFilter, setModeFilter] = useState<"all" | "light" | "dark">("all");

  const activeUni = getStoreUniverse(value);
  const activeGroup = getUniverseCategoryGroup(value);

  const visibleUniverses = useMemo(() => {
    const byCat = getUniversesByCategory(selectedCategory);
    if (modeFilter === "all") return byCat;
    return byCat.filter((u) => u.mode === modeFilter);
  }, [selectedCategory, modeFilter]);

  const activeCategoryMeta = useMemo(
    () =>
      selectedCategory === "all"
        ? null
        : STORE_BACKGROUND_CATEGORIES.find((c) => c.id === selectedCategory) ||
          null,
    [selectedCategory]
  );

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:p-5">
      {/* Top Studio Header */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#F4F1FF] text-[#5B3CF5]">
            <Palette className="h-4.5 w-4.5" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-extrabold text-[#0B0E1D]">
                {title ||
                  (isAr
                    ? `خلفيات المتجر المصنّفة (${STORE_UNIVERSE_PRESETS.length})`
                    : `Backgrounds de la boutique (${STORE_UNIVERSE_PRESETS.length} thèmes)`)}
              </p>
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: activeUni.defaultAccent }}
                />
                <span className="max-w-[140px] truncate">
                  {isAr ? activeUni.nameAr : activeUni.nameFr}
                </span>
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {isAr
                ? "اختر فئتك ثم الخلفية المناسبة — خلفيات معمارية راقية بدون صور أشخاص"
                : "Choisissez une catégorie ci-dessous — ambiances modernes & chic, 100% sans photo de personne"}
            </p>
          </div>
        </div>

        {/* Light / Dark Quick Filter */}
        <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-[10.5px] font-extrabold">
          <button
            type="button"
            onClick={() => setModeFilter("all")}
            className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
              modeFilter === "all"
                ? "bg-[#121526] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {isAr ? "الكل" : "Tous"}
          </button>
          <button
            type="button"
            onClick={() => setModeFilter("light")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
              modeFilter === "light"
                ? "bg-[#121526] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sun className="h-3 w-3" />
            <span>{isAr ? "فاتح" : "Clair"}</span>
          </button>
          <button
            type="button"
            onClick={() => setModeFilter("dark")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
              modeFilter === "dark"
                ? "bg-[#121526] text-white shadow-2xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Moon className="h-3 w-3" />
            <span>{isAr ? "داكن" : "Sombre"}</span>
          </button>
        </div>
      </div>

      {/* Ordered Modular Category Icon Tiles (AREA-Inspired Clean Icon Strip) */}
      <div className="mt-4 grid grid-cols-3 gap-1.5 sm:grid-cols-5 lg:grid-cols-9">
        <button
          type="button"
          onClick={() => setSelectedCategory("all")}
          className={`group relative flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-center transition-all cursor-pointer ${
            selectedCategory === "all"
              ? "border-[#121526] bg-[#121526] text-white shadow-sm"
              : "border-dashed border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white"
          }`}
        >
          <span
            className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
              selectedCategory === "all"
                ? "border-white/25 bg-white/15 text-white"
                : "border-slate-200 bg-white text-slate-700 group-hover:border-[#5B3CF5]/40 group-hover:text-[#5B3CF5]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
          </span>
          <span className="max-w-full truncate text-[9.5px] font-extrabold leading-tight">
            {isAr ? "الكل" : "Toutes"}
          </span>
          <span
            className={`text-[8.5px] font-bold leading-none ${
              selectedCategory === "all" ? "text-white/75" : "text-slate-400"
            }`}
          >
            {STORE_UNIVERSE_PRESETS.length}
          </span>
        </button>

        {STORE_BACKGROUND_CATEGORIES.map((cat) => {
          const Icon = CATEGORY_ICON_MAP[cat.id];
          const count = getUniversesByCategory(cat.id).length;
          const active = selectedCategory === cat.id;
          const hasCurrentTheme = activeGroup === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`group relative flex flex-col items-center justify-center gap-1 rounded-2xl border px-1.5 py-2 text-center transition-all cursor-pointer ${
                active
                  ? "border-[#5B3CF5] bg-[#5B3CF5] text-white shadow-sm"
                  : hasCurrentTheme
                    ? "border-[#5B3CF5]/45 bg-[#F6F3FF] text-[#5B3CF5]"
                    : "border-dashed border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 hover:bg-white"
              }`}
            >
              {hasCurrentTheme && !active && (
                <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#5B3CF5]" />
              )}
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
                  active
                    ? "border-white/25 bg-white/15 text-white"
                    : hasCurrentTheme
                      ? "border-[#5B3CF5]/30 bg-white text-[#5B3CF5]"
                      : "border-slate-200 bg-white text-slate-700 group-hover:border-[#5B3CF5]/40 group-hover:text-[#5B3CF5]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
              <span className="max-w-full truncate text-[9.5px] font-extrabold leading-tight">
                {isAr ? cat.labelAr : CATEGORY_SHORT_LABEL_FR[cat.id]}
              </span>
              <span
                className={`text-[8.5px] font-bold leading-none ${
                  active
                    ? "text-white/75"
                    : hasCurrentTheme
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

      {/* Selected Category Description Bar */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/85 px-3 py-1.5 text-[10.5px] text-slate-600">
        <span className="truncate font-medium">
          {activeCategoryMeta
            ? isAr
              ? `${activeCategoryMeta.labelAr} — ${activeCategoryMeta.descAr}`
              : `${activeCategoryMeta.labelFr} — ${activeCategoryMeta.descFr}`
            : isAr
              ? "جميع الفئات مرتبة: عطور، تجميل، أزياء، مجوهرات، ديكور، تقنية ومأكولات"
              : "Toutes les ambiances classées : travertin, lin, marbre, soie, AREA modulaire & titane"}
        </span>
        <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-slate-700 ring-1 ring-slate-200/80">
          {visibleUniverses.length} {isAr ? "خلفية" : "fonds"}
        </span>
      </div>

      {/* Background Cards Grid */}
      {visibleUniverses.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center text-xs text-slate-500">
          {isAr
            ? "لا توجد خلفية بهذا الفلتر — جرّب «الكل»"
            : "Aucun fond avec ce filtre — essayez « Tous »."}
        </div>
      ) : (
        <div
          className={`mt-3 grid gap-2.5 ${
            compact
              ? "max-h-[300px] grid-cols-2 overflow-y-auto pe-1 sm:grid-cols-3"
              : "max-h-[420px] grid-cols-2 overflow-y-auto pe-1 sm:grid-cols-3 md:grid-cols-4"
          }`}
        >
          {visibleUniverses.map((uni) => {
            const active = value === uni.id;
            const patternClass = getStorePatternClass(
              uni.pattern,
              uni.mode === "dark"
            );
            const uniGroup = getUniverseCategoryGroup(uni.id);
            const GroupIcon = CATEGORY_ICON_MAP[uniGroup];
            return (
              <button
                key={uni.id}
                type="button"
                onClick={() => onChange(uni.id)}
                className={`group flex flex-col overflow-hidden rounded-2xl border text-start transition-all cursor-pointer ${
                  active
                    ? "scale-[1.01] border-[#5B3CF5] bg-white shadow-md ring-2 ring-[#5B3CF5]/25"
                    : "border-slate-200/85 bg-white hover:border-slate-300 hover:shadow-xs"
                }`}
              >
                {/* Pure Architectural Swatch */}
                <div
                  className="relative flex h-17 w-full flex-col justify-between overflow-hidden p-2"
                  style={{ background: uni.heroBg }}
                >
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 opacity-90 ${patternClass}`}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-1">
                    <span
                      className="inline-flex max-w-[82%] items-center gap-0.5 truncate rounded-full px-1.5 py-0.5 text-[8px] font-extrabold shadow-2xs"
                      style={{
                        background: uni.buttonGradient,
                        color: uni.buttonText,
                      }}
                    >
                      <Sparkles className="h-2 w-2 shrink-0" />
                      <span className="truncate">
                        {uni.inspirationTag ||
                          (uni.mode === "dark" ? "Luxe Dark" : "Clair Chic")}
                      </span>
                    </span>

                    {active && (
                      <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-[#5B3CF5] text-white shadow-xs">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Minimalist abstract palette pill preview */}
                  <div className="relative z-10 flex items-center justify-between gap-1">
                    <span
                      className="h-1.5 w-10 rounded-full opacity-80"
                      style={{ backgroundColor: uni.textPrimary }}
                    />
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-white/60 shadow-2xs"
                      style={{ backgroundColor: uni.defaultAccent }}
                    />
                  </div>
                </div>

                {/* Clean Metadata Footer with Small Category Symbol */}
                <div className="flex items-start justify-between gap-1.5 p-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-extrabold text-[#0B0E1D]">
                      {isAr ? uni.nameAr : uni.nameFr}
                    </p>
                    <p className="mt-0.5 truncate text-[9.5px] font-medium text-slate-500">
                      {isAr ? uni.sectorAr : uni.sectorFr}
                    </p>
                  </div>
                  <span
                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500"
                    title={CATEGORY_SHORT_LABEL_FR[uniGroup]}
                  >
                    <GroupIcon className="h-2.5 w-2.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
