"use client";

import { Check, Palette, RotateCcw, Sparkles, Type } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  STORE_ARABIC_FONTS,
  STORE_LATIN_FONTS,
  STORE_TEXT_COLOR_PALETTES,
  STORE_TEXT_SWATCHES,
} from "@/lib/constants";
import type {
  StoreCustomization,
  StoreFontArabic,
  StoreFontLatin,
  StoreHeadingStyle,
  StoreTextScale,
} from "@/types/database";

interface TypographyColorStudioProps {
  custom: StoreCustomization;
  onUpdate: <K extends keyof StoreCustomization>(
    key: K,
    value: StoreCustomization[K]
  ) => void;
  onPatch: (patch: Partial<StoreCustomization>) => void;
}

const HEADING_SIZE_OPTIONS: {
  id: StoreTextScale;
  label: string;
  sub: string;
}[] = [
  { id: "sm", label: "S", sub: "Discret" },
  { id: "md", label: "M", sub: "Équilibré" },
  { id: "lg", label: "L", sub: "Grand" },
  { id: "xl", label: "XL", sub: "Impact" },
];

const BODY_SIZE_OPTIONS: {
  id: "sm" | "md" | "lg";
  label: string;
  sub: string;
}[] = [
  { id: "sm", label: "Petit", sub: "Compact" },
  { id: "md", label: "Normal", sub: "Confort" },
  { id: "lg", label: "Grand", sub: "Très lisible" },
];

const HEADING_STYLE_OPTIONS: {
  id: StoreHeadingStyle;
  label: string;
  sampleClass: string;
}[] = [
  { id: "normal", label: "Normal", sampleClass: "font-medium" },
  { id: "bold", label: "Gras", sampleClass: "font-extrabold" },
  { id: "italic", label: "Italique", sampleClass: "font-semibold italic" },
  { id: "uppercase", label: "MAJUSCULES", sampleClass: "font-bold uppercase tracking-wider" },
];

const BODY_WEIGHT_OPTIONS: {
  id: "light" | "normal" | "medium";
  label: string;
  weightClass: string;
}[] = [
  { id: "light", label: "Fin", weightClass: "font-light" },
  { id: "normal", label: "Normal", weightClass: "font-normal" },
  { id: "medium", label: "Semi-Gras", weightClass: "font-semibold" },
];

type ColorRoleKey =
  | "title_color"
  | "accent_text_color"
  | "body_text_color"
  | "price_color"
  | "button_text_color";

const COLOR_ROLES: {
  key: ColorRoleKey;
  labelFr: string;
  labelAr: string;
  hintFr: string;
  sampleFr: string;
}[] = [
  {
    key: "title_color",
    labelFr: "Titres principaux",
    labelAr: "العناوين الرئيسية",
    hintFr: "Nom boutique, grand titre Hero & sections",
    sampleFr: "Collection Prestige",
  },
  {
    key: "accent_text_color",
    labelFr: "Mots-clés & Accent",
    labelAr: "الكلمات المميزة",
    hintFr: "Mot mis en valeur dans le Hero & badges",
    sampleFr: "Édition Exclusive",
  },
  {
    key: "body_text_color",
    labelFr: "Descriptions & Textes",
    labelAr: "النصوص والوصف",
    hintFr: "Sous-titres, descriptions, avis & FAQ",
    sampleFr: "Livraison rapide partout en Tunisie",
  },
  {
    key: "price_color",
    labelFr: "Prix des produits",
    labelAr: "أسعار المنتجات",
    hintFr: "Tarifs affichés sur vos cartes produits",
    sampleFr: "129.00 TND",
  },
  {
    key: "button_text_color",
    labelFr: "Texte des boutons",
    labelAr: "كتابة الأزرار",
    hintFr: "Écriture à l'intérieur des boutons Commander",
    sampleFr: "Commander maintenant",
  },
];

export function TypographyColorStudio({
  custom,
  onUpdate,
  onPatch,
}: TypographyColorStudioProps) {
  const activeLatin: StoreFontLatin = custom.font_latin || "inter";
  const activeArabic: StoreFontArabic = custom.font_arabic || "cairo";
  const activeHeadingSize: StoreTextScale = custom.heading_font_size || "md";
  const activeBodySize: "sm" | "md" | "lg" = custom.body_font_size || "md";
  const activeHeadingStyle: StoreHeadingStyle = custom.heading_style || "bold";
  const activeBodyWeight: "light" | "normal" | "medium" =
    custom.body_weight || "normal";

  const activePaletteId =
    STORE_TEXT_COLOR_PALETTES.find(
      (p) =>
        (custom.title_color || "") === p.title_color &&
        (custom.accent_text_color || "") === p.accent_text_color &&
        (custom.body_text_color || "") === p.body_text_color &&
        (custom.price_color || "") === p.price_color &&
        (custom.button_text_color || "") === p.button_text_color
    )?.id || null;

  const hasAnyCustomColor = Boolean(
    custom.title_color ||
      custom.accent_text_color ||
      custom.body_text_color ||
      custom.price_color ||
      custom.button_text_color
  );

  return (
    <div className="space-y-6">
      {/* 1. POLICES D'ÉCRITURE (FRANÇAIS & ARABE) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Type className="h-4 w-4 text-[#5B3CF5]" />
            <span>1. Choisir l&apos;écriture (Français &amp; العربية)</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Choisissez la police d&apos;écriture en français ET en arabe — cliquez sur le bouton{" "}
            <strong className="text-slate-800">FR / عربي</strong> dans l&apos;aperçu en direct pour tester les deux langues.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Latin / Français Fonts */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Police Français / Latin
              </span>
              <span className="rounded-full bg-[#F2EEFF] px-2 py-0.5 text-[10px] font-bold text-[#5B3CF5]">
                {STORE_LATIN_FONTS.length} styles
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {STORE_LATIN_FONTS.map((font) => {
                const selected = activeLatin === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onUpdate("font_latin", font.id)}
                    className={`group relative flex flex-col items-start rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                      selected
                        ? "border-[#5B3CF5] bg-[#F7F5FF] ring-2 ring-[#5B3CF5]/20 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    {selected && (
                      <span className="absolute right-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5B3CF5] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-slate-500">
                      {font.name}
                    </span>
                    <span
                      className="mt-1 text-base font-bold text-[#16192C] leading-snug"
                      style={{ fontFamily: font.fontFamily }}
                    >
                      {font.sample}
                    </span>
                    <span className="mt-1 text-[10px] font-medium text-slate-400">
                      {font.tagFr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Arabic Fonts */}
          <div className="space-y-2.5 border-t border-slate-100 pt-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Police Arabe — اختيار الخط العربي
              </span>
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                {STORE_ARABIC_FONTS.length} خطوط عربية
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {STORE_ARABIC_FONTS.map((font) => {
                const selected = activeArabic === font.id;
                return (
                  <button
                    key={font.id}
                    type="button"
                    onClick={() => onUpdate("font_arabic", font.id)}
                    className={`group relative flex flex-col items-end rounded-2xl border p-3 text-right transition-all cursor-pointer ${
                      selected
                        ? "border-[#5B3CF5] bg-[#F7F5FF] ring-2 ring-[#5B3CF5]/20 shadow-xs"
                        : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    {selected && (
                      <span className="absolute left-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#5B3CF5] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                    <span className="text-[11px] font-bold text-slate-500">
                      {font.name} • {font.nameAr}
                    </span>
                    <span
                      dir="rtl"
                      className="mt-1 text-base font-bold text-[#16192C] leading-snug"
                      style={{ fontFamily: font.fontFamily }}
                    >
                      {font.sampleAr}
                    </span>
                    <span className="mt-1 text-[10px] font-medium text-slate-400">
                      {font.tagFr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. DIMENSIONS & STYLE D'ÉCRITURE */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Sparkles className="h-4 w-4 text-[#5B3CF5]" />
            <span>2. Dimension &amp; Type d&apos;écriture</span>
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Ajustez la taille et le style des titres et textes en un seul clic.
          </p>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          {/* Heading Size */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800">
              Dimension des titres
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {HEADING_SIZE_OPTIONS.map((opt) => {
                const selected = activeHeadingSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate("heading_font_size", opt.id)}
                    className={`flex flex-col items-center rounded-xl border px-2 py-2 transition-all cursor-pointer ${
                      selected
                        ? "border-[#16192C] bg-[#16192C] text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm font-black">{opt.label}</span>
                    <span
                      className={`text-[9.5px] ${
                        selected ? "text-white/75" : "text-slate-400"
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body Size */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800">
              Dimension du texte normal
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {BODY_SIZE_OPTIONS.map((opt) => {
                const selected = activeBodySize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate("body_font_size", opt.id)}
                    className={`flex flex-col items-center rounded-xl border px-2 py-2 transition-all cursor-pointer ${
                      selected
                        ? "border-[#16192C] bg-[#16192C] text-white shadow-xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-xs font-extrabold">{opt.label}</span>
                    <span
                      className={`text-[9.5px] ${
                        selected ? "text-white/75" : "text-slate-400"
                      }`}
                    >
                      {opt.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Heading Style */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800">
              Style des titres
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {HEADING_STYLE_OPTIONS.map((opt) => {
                const selected = activeHeadingStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate("heading_style", opt.id)}
                    className={`rounded-xl border px-3 py-2 text-xs transition-all cursor-pointer ${
                      opt.sampleClass
                    } ${
                      selected
                        ? "border-[#5B3CF5] bg-[#F2EEFF] text-[#5B3CF5] shadow-2xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Body Weight */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-slate-800">
              Épaisseur du texte
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {BODY_WEIGHT_OPTIONS.map((opt) => {
                const selected = activeBodyWeight === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdate("body_weight", opt.id)}
                    className={`rounded-xl border px-2 py-2.5 text-xs transition-all cursor-pointer ${
                      opt.weightClass
                    } ${
                      selected
                        ? "border-[#5B3CF5] bg-[#F2EEFF] text-[#5B3CF5] shadow-2xs"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. PALETTES DE COULEURS D'ÉCRITURE EN 1 CLIC */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Palette className="h-4 w-4 text-[#5B3CF5]" />
                <span>
                  3. Palette de couleurs d&apos;écriture ({STORE_TEXT_COLOR_PALETTES.length} choix en 1 clic)
                </span>
              </CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Choisissez une harmonie prête à l&apos;emploi, puis ajustez chaque écriture ci-dessous si besoin.
              </p>
            </div>
            {hasAnyCustomColor && (
              <button
                type="button"
                onClick={() =>
                  onPatch({
                    title_color: "",
                    accent_text_color: "",
                    body_text_color: "",
                    price_color: "",
                    button_text_color: "",
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Réinitialiser en Auto
              </button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Ready-made Palettes */}
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {STORE_TEXT_COLOR_PALETTES.map((pal) => {
              const selected = activePaletteId === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() =>
                    onPatch({
                      title_color: pal.title_color,
                      accent_text_color: pal.accent_text_color,
                      body_text_color: pal.body_text_color,
                      price_color: pal.price_color,
                      button_text_color: pal.button_text_color,
                    })
                  }
                  className={`relative flex flex-col items-start rounded-2xl border p-3 text-left transition-all cursor-pointer ${
                    selected
                      ? "border-[#5B3CF5] bg-[#F7F5FF] ring-2 ring-[#5B3CF5]/20 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70"
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <div className="flex items-center -space-x-1">
                      {pal.swatches.map((hex, idx) => (
                        <span
                          key={`${pal.id}-${idx}`}
                          className="h-5 w-5 rounded-full border-2 border-white shadow-xs"
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                    </div>
                    {selected && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#5B3CF5] text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <span className="mt-2 text-xs font-extrabold text-[#16192C]">
                    {pal.nameFr}
                  </span>
                  <span className="text-[10.5px] text-slate-500">
                    {pal.descriptionFr}
                  </span>
                </button>
              );
            })}
          </div>

          {/* 4. COULEUR SIMPLE DE CHAQUE ÉCRITURE */}
          <div className="space-y-3 border-t border-slate-100 pt-5">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                4. Couleur de chaque écriture (personnalisation simple)
              </p>
              <p className="text-[11px] text-muted-foreground">
                Cliquez une pastille ou choisissez n&apos;importe quelle couleur libre pour chaque élément.
              </p>
            </div>

            <div className="space-y-2.5">
              {COLOR_ROLES.map((role) => {
                const value = custom[role.key] || "";
                return (
                  <div
                    key={role.key}
                    className="flex flex-col gap-2.5 rounded-2xl border border-slate-200/90 bg-slate-50/50 p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#16192C]">
                          {role.labelFr}
                        </span>
                        <span className="text-[10.5px] font-medium text-slate-400">
                          {role.labelAr}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-slate-500">
                        {role.hintFr}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {/* Auto button */}
                      <button
                        type="button"
                        onClick={() => onUpdate(role.key, "")}
                        className={`rounded-lg border px-2 py-1 text-[10px] font-extrabold transition-colors cursor-pointer ${
                          !value
                            ? "border-[#16192C] bg-[#16192C] text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                        }`}
                      >
                        Auto
                      </button>

                      {/* Curated Quick Swatches */}
                      {STORE_TEXT_SWATCHES.slice(0, 14).map((hex) => {
                        const isSelected =
                          value.toUpperCase() === hex.toUpperCase();
                        return (
                          <button
                            key={`${role.key}-${hex}`}
                            type="button"
                            title={hex}
                            onClick={() => onUpdate(role.key, hex)}
                            className={`h-6 w-6 rounded-full border transition-transform hover:scale-110 cursor-pointer ${
                              isSelected
                                ? "scale-110 ring-2 ring-[#5B3CF5] ring-offset-1 border-white"
                                : "border-slate-300/90"
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        );
                      })}

                      {/* Native Free Color Picker */}
                      <label
                        title="Choisir une autre couleur"
                        className="relative flex h-6 w-6 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-slate-400 bg-white text-[10px] font-black text-slate-600 hover:border-[#5B3CF5]"
                        style={
                          value &&
                          !STORE_TEXT_SWATCHES.slice(0, 14).some(
                            (s) => s.toUpperCase() === value.toUpperCase()
                          )
                            ? { backgroundColor: value, borderStyle: "solid" }
                            : undefined
                        }
                      >
                        {!value ||
                        STORE_TEXT_SWATCHES.slice(0, 14).some(
                          (s) => s.toUpperCase() === value.toUpperCase()
                        )
                          ? "+"
                          : ""}
                        <input
                          type="color"
                          value={value || "#16192C"}
                          onChange={(e) =>
                            onUpdate(role.key, e.target.value.toUpperCase())
                          }
                          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                        />
                      </label>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
