"use client";

import { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import {
  Store,
  Phone,
  Sparkles,
  Loader2,
  Upload,
  Gift,
  CheckCircle2,
  BadgeCheck,
  MessageCircle,
  Image as ImageIcon,
  Check,
  Globe,
  Instagram,
  Plus,
  X,
  Layers,
} from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { RenderCategoryIcon } from "./categories-manager";
import { BackgroundUniversePicker } from "./background-universe-picker";
import { DesignStylePicker } from "./design-style-picker";
import {
  STORE_COLOR_PRESETS,
  STORE_UNIVERSE_PRESETS,
  getStoreDesignStyle,
  getStoreUniverse,
} from "@/lib/constants";
import { siteConfig } from "@/config/site";
import {
  compressImageFile,
  getInitials,
  isReservedSlug,
  slugify,
} from "@/lib/utils";
import type { Profile, StoreDesignStyle } from "@/types/database";

export function CreateStoreStudio({ user }: { user: Profile }) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [description, setDescription] = useState("");
  const [themeUniverse, setThemeUniverse] = useState("parfum_oud_luxe");
  const [designStyle, setDesignStyle] =
    useState<StoreDesignStyle>("luxe_maison");
  const [primaryColor, setPrimaryColor] = useState("#D4AF37");
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [facebookUrl] = useState("");
  const [customCategories, setCustomCategories] = useState<
    { name: string; name_ar?: string | null; icon?: string | null }[]
  >(() =>
    STORE_UNIVERSE_PRESETS[0].defaultCategories.map((c) => ({
      name: c.fr,
      name_ar: c.ar,
      icon: c.icon,
    }))
  );
  const [newCatInput, setNewCatInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Load universe & design style chosen during registration (/register) if any
  useEffect(() => {
    try {
      const savedUni = localStorage.getItem("BOUTIKI_SELECTED_UNIVERSE");
      const savedStyle = localStorage.getItem("BOUTIKI_SELECTED_STYLE");
      if (savedUni) {
        const preset = STORE_UNIVERSE_PRESETS.find((u) => u.id === savedUni);
        if (preset) {
          setThemeUniverse(preset.id);
          setPrimaryColor(preset.defaultAccent);
          setDesignStyle(getStoreDesignStyle(savedStyle, preset.id).id);
          setCustomCategories(
            preset.defaultCategories.map((c) => ({
              name: c.fr,
              name_ar: c.ar,
              icon: c.icon,
            }))
          );
        }
      } else if (savedStyle) {
        setDesignStyle(getStoreDesignStyle(savedStyle, "parfum_oud_luxe").id);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (!slugTouched) {
      const generated = slugify(name);
      setSlug(
        generated && !isReservedSlug(generated)
          ? generated
          : generated
            ? `boutique-${generated}`
            : ""
      );
    }
  }, [name, slugTouched]);

  function handleSelectUniverse(universeId: string) {
    setThemeUniverse(universeId);
    const preset = STORE_UNIVERSE_PRESETS.find((u) => u.id === universeId);
    if (preset) {
      setPrimaryColor(preset.defaultAccent);
      setDesignStyle(getStoreDesignStyle(null, preset.id).id);
      setCustomCategories(
        preset.defaultCategories.map((c) => ({
          name: c.fr,
          name_ar: c.ar,
          icon: c.icon,
        }))
      );
    }
  }

  function handleAddCustomCat() {
    const clean = newCatInput.trim();
    if (!clean) return;
    if (
      customCategories.some(
        (c) => c.name.trim().toLowerCase() === clean.toLowerCase()
      )
    ) {
      setNewCatInput("");
      return;
    }
    setCustomCategories((prev) => [
      ...prev,
      { name: clean, name_ar: null, icon: "sparkles" },
    ]);
    setNewCatInput("");
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const compressed = await compressImageFile(file, 512, 0.85);
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("kind", "logo");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'upload du logo");
        return;
      }
      setLogoUrl(data.url);
      toast.success("Logo importé !");
    } finally {
      setUploadingLogo(false);
    }
  }

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const compressed = await compressImageFile(file, 1280, 0.85);
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("kind", "banner");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'upload de la bannière");
        return;
      }
      setBannerUrl(data.url);
      toast.success("Bannière importée !");
    } finally {
      setUploadingBanner(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleanName = name.trim();
    if (cleanName.length < 2) {
      toast.error(
        "Veuillez donner un nom à votre boutique (min. 2 caractères)"
      );
      return;
    }

    const digits = whatsappNumber.replace(/\D/g, "");
    if (digits.length < 8) {
      toast.error(
        "Veuillez saisir votre numéro WhatsApp à 8 chiffres (ex: 98 123 456)"
      );
      return;
    }

    const finalSlug =
      slug.trim().length >= 3 && !isReservedSlug(slug.trim())
        ? slug.trim()
        : `boutique-${slugify(cleanName) || Date.now().toString().slice(-5)}`;

    setSubmitError(null);
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          slug: finalSlug,
          description:
            description.trim() ||
            `Découvrez une collection d'exception chez ${cleanName} — Livraison rapide en Tunisie.`,
          primary_color: primaryColor,
          theme_universe: themeUniverse,
          logo_url: logoUrl,
          banner_url: bannerUrl,
          whatsapp_number: whatsappNumber,
          instagram_url: instagramUrl,
          facebook_url: facebookUrl,
          categories: customCategories,
          customization: {
            design_style: designStyle,
            hero_layout: getStoreDesignStyle(designStyle, themeUniverse)
              .defaultHeroLayout,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data.error ||
          `Impossible de créer la boutique (code ${res.status})`;
        setSubmitError(msg);
        toast.error(msg);
        setSaving(false);
        return;
      }
      toast.success(
        `Félicitations ! Votre boutique « ${cleanName} » est en ligne avec ${siteConfig.plans.free.trialDays} jours gratuits 🎉`
      );
      window.location.replace("/dashboard?created=1");
    } catch {
      const msg = "Erreur réseau, veuillez réessayer";
      setSubmitError(msg);
      toast.error(msg);
      setSaving(false);
    }
  }

  const activeUni = getStoreUniverse(themeUniverse, name, primaryColor);
  const activeStyle = getStoreDesignStyle(designStyle, themeUniverse);
  const firstName = user.full_name?.split(" ")[0] || "Vendeur";
  const previewName = name.trim() || "Dali Parfum";
  const previewSlug = slug || "dali-parfum";
  const previewDesc =
    description.trim() ||
    (isAr
      ? `${activeUni.spotlightTitleAr} — ${activeUni.spotlightSubAr}`
      : `${activeUni.spotlightTitleFr} — ${activeUni.spotlightSubFr}`);

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 sm:space-y-5">
      {/* 1. APERÇU EN DIRECT DU DESIGN STYLE & DE L'UNIVERS DE LA BOUTIQUE */}
      <div
        className={`overflow-hidden border p-4 shadow-2xl transition-all sm:p-6 ${
          designStyle === "minimal_chic"
            ? "rounded-xl"
            : designStyle === "soft_beauty"
              ? "rounded-[32px]"
              : designStyle === "cyber_modern"
                ? "rounded-2xl"
                : "rounded-3xl"
        }`}
        style={{
          background: activeUni.heroBg,
          borderColor: activeUni.cardBorder,
          color: activeUni.textPrimary,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[10.5px] font-extrabold text-amber-300 backdrop-blur-md sm:text-xs">
            <Gift className="h-3.5 w-3.5" />
            <span>
              Bonjour {firstName} 👋 • {siteConfig.plans.free.trialDays} jours
              d&apos;essai gratuit
            </span>
          </span>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/25 px-2.5 py-1 text-[10px] font-extrabold backdrop-blur-md">
              <Sparkles className="h-3 w-3" style={{ color: primaryColor }} />
              <span>
                Style : {isAr ? activeStyle.nameAr : activeStyle.nameFr}
              </span>
            </span>
            <span
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10.5px] font-extrabold shadow-xs"
              style={{
                background: activeUni.buttonGradient,
                color: activeUni.buttonText,
              }}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>
                {isAr ? activeUni.sectorAr : activeUni.sectorFr}
              </span>
            </span>
          </div>
        </div>

        {/* Aperçu Hero & Mini Cartes Produits dans le Design Style sélectionné */}
        <div
          className={`mt-4 flex flex-col gap-4 ${
            activeStyle.defaultHeroLayout === "centered"
              ? "items-center text-center"
              : "sm:flex-row sm:items-center sm:justify-between"
          }`}
        >
          <div
            className={`flex items-center gap-3.5 ${
              activeStyle.defaultHeroLayout === "centered"
                ? "flex-col text-center"
                : ""
            }`}
          >
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 text-base font-extrabold shadow-lg sm:h-16 sm:w-16 sm:text-lg ${
                designStyle === "soft_beauty" || designStyle === "royal_palace"
                  ? "rounded-full"
                  : designStyle === "editorial_vogue"
                    ? "rounded-none"
                    : designStyle === "minimal_chic" ||
                        designStyle === "cyber_modern" ||
                        designStyle === "street_drop"
                      ? "rounded-xl"
                      : "rounded-2xl"
              }`}
              style={{
                background: activeUni.buttonGradient,
                color: activeUni.buttonText,
                borderColor: primaryColor,
              }}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt="Logo"
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(previewName)
              )}
            </div>

            <div className="min-w-0">
              <p
                className="text-[10px] font-extrabold uppercase tracking-[0.2em]"
                style={{ color: primaryColor }}
              >
                ✦ {previewName.toUpperCase()} ✦
              </p>
              <div
                className={`flex items-center gap-1.5 ${
                  activeStyle.defaultHeroLayout === "centered"
                    ? "justify-center"
                    : ""
                }`}
              >
                <h2
                  className={`truncate text-lg sm:text-2xl ${activeStyle.heroTitleClass}`}
                >
                  {isAr ? activeUni.heroTitleAr : activeUni.heroTitleFr}{" "}
                  <span style={{ color: primaryColor }}>
                    {isAr ? activeUni.heroAccentAr : activeUni.heroAccentFr}
                  </span>
                </h2>
                <BadgeCheck className="h-4.5 w-4.5 shrink-0 text-sky-400" />
              </div>
              <p
                className="mt-0.5 line-clamp-1 text-xs"
                style={{ color: activeUni.textMuted }}
              >
                boutiki.tn/{previewSlug} — {previewDesc}
              </p>
            </div>
          </div>

          <span
            className={`inline-flex h-10 shrink-0 items-center justify-center gap-2 px-5 text-xs font-extrabold shadow-md ${activeStyle.heroCtaClass}`}
            style={{
              background: activeUni.buttonGradient,
              color: activeUni.buttonText,
            }}
          >
            <MessageCircle className="h-3.5 w-3.5" />
            <span>Découvrir la collection</span>
          </span>
        </div>

        {/* Mini Aperçu 3 Cartes Produits montrant l'architecture du style choisi */}
        <div
          className="mt-4 grid grid-cols-3 gap-2 border-t pt-3.5"
          style={{ borderColor: activeUni.cardBorder }}
        >
          {[
            { label: customCategories[0]?.name || "Nouveauté", price: "89 DT" },
            { label: customCategories[1]?.name || "Best-seller", price: "120 DT" },
            { label: customCategories[2]?.name || "Édition", price: "65 DT" },
          ].map((sample, idx) => (
            <div
              key={idx}
              className={`flex flex-col justify-between border p-1.5 backdrop-blur-md sm:p-2 ${activeStyle.cardRadiusClass}`}
              style={{
                background:
                  activeStyle.surfaceTreatment === "glass"
                    ? activeUni.mode === "dark"
                      ? "rgba(255,255,255,0.08)"
                      : "rgba(255,255,255,0.75)"
                    : activeUni.cardBg,
                borderColor:
                  activeStyle.surfaceTreatment === "gilded"
                    ? `${primaryColor}66`
                    : activeUni.cardBorder,
              }}
            >
              <div
                className={`flex h-10 items-center justify-center sm:h-12 ${
                  designStyle === "medina_atelier" ||
                  designStyle === "royal_palace" ||
                  designStyle === "mediterranean_resort"
                    ? "rounded-t-[18px] rounded-b-md"
                    : designStyle === "editorial_vogue" ||
                        designStyle === "swiss_grid"
                      ? "rounded-none"
                      : designStyle === "minimal_chic" ||
                          designStyle === "gallery_monochrome" ||
                          designStyle === "apothecary_lab" ||
                          designStyle === "luxury_lookbook"
                        ? "rounded-sm"
                        : designStyle === "soft_beauty" ||
                            designStyle === "nordic_glass" ||
                            designStyle === "bento_studio"
                          ? "rounded-2xl"
                          : designStyle === "organic_botanic"
                            ? "rounded-tl-2xl rounded-br-2xl rounded-tr-md rounded-bl-md"
                            : "rounded-lg"
                }`}
                style={{
                  background:
                    activeUni.mode === "dark"
                      ? "rgba(255,255,255,0.06)"
                      : "rgba(15,23,42,0.05)",
                }}
              >
                <Sparkles
                  className="h-3.5 w-3.5 opacity-70"
                  style={{ color: primaryColor }}
                />
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1 px-0.5">
                <span
                  className={`truncate text-[9.5px] sm:text-[11px] ${activeStyle.cardTitleClass}`}
                >
                  {sample.label}
                </span>
                <span
                  className="shrink-0 text-[9.5px] font-black sm:text-[11px]"
                  style={{ color: primaryColor }}
                >
                  {sample.price}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. FORMULAIRE DE CRÉATION + BACKGROUNDS CLASSÉS PAR CATÉGORIE + 12 DESIGN STYLES */}
      <Card className="overflow-hidden rounded-3xl border-[#E6E4F4] p-4 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
          {/* Étape 1 : Galerie de 28 Backgrounds classés par catégorie (100% sans photo de personne) */}
          <BackgroundUniversePicker
            value={themeUniverse}
            onChange={handleSelectUniverse}
            isAr={isAr}
            title={
              isAr
                ? `1. اختر فئة وخلفية متجرك (${STORE_UNIVERSE_PRESETS.length} خلفية احترافية بدون صور أشخاص)`
                : `1. Choisissez le background par catégorie (${STORE_UNIVERSE_PRESETS.length} thèmes sans photo)`
            }
          />

          {/* Étape 2 : Choix du Design Style (6 architectures correspondant aux catégories) */}
          <DesignStylePicker
            value={designStyle}
            onChange={setDesignStyle}
            themeUniverse={themeUniverse}
            primaryColor={primaryColor}
            isAr={isAr}
          />

          {/* Ligne 1 : Nom de la boutique + WhatsApp */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3.5">
            <div className="col-span-6 space-y-1">
              <Label
                htmlFor="storeName"
                className="text-[11px] font-bold sm:text-xs"
              >
                Nom boutique <span className="text-rose-500">*</span>
              </Label>
              <div className="relative">
                <Store className="pointer-events-none absolute inset-y-0 start-2.5 my-auto h-3.5 w-3.5 text-muted-foreground sm:start-3 sm:h-4 sm:w-4" />
                <Input
                  id="storeName"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dali Parfum"
                  className="h-10.5 rounded-xl ps-8 text-xs sm:h-11 sm:rounded-2xl sm:ps-9 sm:text-sm"
                />
              </div>
            </div>

            <div className="col-span-6 space-y-1">
              <Label htmlFor="wa" className="text-[11px] font-bold sm:text-xs">
                WhatsApp (+216) <span className="text-rose-500">*</span>
              </Label>
              <div className="flex items-center" dir="ltr">
                <span className="inline-flex h-10.5 items-center gap-0.5 rounded-s-xl border border-e-0 bg-muted/70 px-2 text-[10px] font-extrabold text-foreground sm:h-11 sm:rounded-s-2xl sm:px-2.5 sm:text-xs">
                  <Phone className="hidden h-3 w-3 text-muted-foreground sm:inline" />
                  +216
                </span>
                <Input
                  id="wa"
                  type="tel"
                  inputMode="numeric"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="98 123 456"
                  className="h-10.5 rounded-s-none rounded-e-xl px-2 text-xs sm:h-11 sm:rounded-e-2xl sm:px-3 sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Ligne 2 : Lien public + Instagram */}
          <div className="grid grid-cols-12 gap-2.5 sm:gap-3.5">
            <div className="col-span-7 space-y-1 sm:col-span-6">
              <Label
                htmlFor="storeSlug"
                className="text-[11px] font-bold sm:text-xs"
              >
                Lien boutique <span className="text-rose-500">*</span>
              </Label>
              <div className="flex items-center" dir="ltr">
                <span className="inline-flex h-10.5 items-center gap-1 rounded-s-xl border border-e-0 bg-muted/70 px-2 text-[10px] font-bold text-muted-foreground sm:h-11 sm:rounded-s-2xl sm:px-3 sm:text-xs">
                  <Globe className="hidden h-3 w-3 sm:inline" />/
                </span>
                <Input
                  id="storeSlug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="dali-parfum"
                  className="h-10.5 rounded-s-none rounded-e-xl px-2.5 text-xs sm:h-11 sm:rounded-e-2xl sm:px-3 sm:text-sm"
                />
              </div>
            </div>

            <div className="col-span-5 space-y-1 sm:col-span-6">
              <Label htmlFor="ig" className="text-[11px] font-bold sm:text-xs">
                Instagram
              </Label>
              <div className="relative">
                <Instagram className="pointer-events-none absolute inset-y-0 start-2.5 my-auto h-3.5 w-3.5 text-pink-500 sm:start-3 sm:h-4 sm:w-4" />
                <Input
                  id="ig"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  placeholder="@maboutique"
                  className="h-10.5 rounded-xl ps-8 text-xs sm:h-11 sm:rounded-2xl sm:ps-9 sm:text-sm"
                />
              </div>
            </div>
          </div>

          {/* Ligne 3 : Upload Logo + Upload Bannière */}
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5">
            <label className="group flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E6E4F4] bg-[#FAF9FF] p-2.5 transition-all hover:border-[#5B3CF5]/40 hover:bg-white sm:p-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-extrabold text-white shadow-xs"
                style={{ backgroundColor: primaryColor }}
              >
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt="Logo"
                    className="h-full w-full object-cover"
                  />
                ) : uploadingLogo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-[#121526]">
                  Logo boutique
                </p>
                <p className="truncate text-[10px] font-semibold text-[#5B3CF5]">
                  {logoUrl ? "Changer photo" : "+ Ajouter logo"}
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </label>

            <label className="group flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#E6E4F4] bg-[#FAF9FF] p-2.5 transition-all hover:border-[#5B3CF5]/40 hover:bg-white sm:p-3">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl text-white shadow-xs"
                style={{ background: activeUni.previewGradient }}
              >
                {bannerUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bannerUrl}
                    alt="Bannière"
                    className="h-full w-full object-cover"
                  />
                ) : uploadingBanner ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImageIcon className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-extrabold text-[#121526]">
                  Image Hero (optionnel)
                </p>
                <p className="truncate text-[10px] font-semibold text-[#5B3CF5]">
                  {bannerUrl ? "Changer image" : "+ Image vedette"}
                </p>
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBannerUpload}
              />
            </label>
          </div>

          {/* Ligne 4 : Couleur d'accentuation */}
          <div className="rounded-2xl border border-[#E6E4F4] bg-[#FAF9FF] p-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#121526]">
                Nuance d&apos;accentuation (Boutons & Badges)
              </p>
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white"
                style={{ backgroundColor: primaryColor }}
              >
                {STORE_COLOR_PRESETS.find((c) => c.value === primaryColor)
                  ?.name || primaryColor}
              </span>
            </div>
            <div className="grid grid-cols-8 gap-1.5 sm:gap-2">
              {STORE_COLOR_PRESETS.map((preset) => {
                const active = primaryColor === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setPrimaryColor(preset.value)}
                    title={preset.name}
                    className={`flex h-8 w-full items-center justify-center rounded-xl border transition-all cursor-pointer sm:h-9 ${
                      active
                        ? "scale-105 border-[#121526] bg-white shadow-xs ring-2 ring-[#5B3CF5]/25"
                        : "border-transparent bg-white/60 hover:bg-white"
                    }`}
                  >
                    <span
                      className="flex h-5.5 w-5.5 items-center justify-center rounded-full text-white shadow-2xs sm:h-6 sm:w-6"
                      style={{ backgroundColor: preset.value }}
                    >
                      {active && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ligne 5 : Slogan / Description */}
          <div className="space-y-1">
            <Label htmlFor="desc" className="text-[11px] font-bold sm:text-xs">
              Slogan / Description courte (optionnel)
            </Label>
            <Textarea
              id="desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex : Découvrez une collection de parfums d'exception, une signature olfactive unique..."
              className="min-h-[54px] rounded-2xl text-xs sm:text-sm"
            />
          </div>

          {/* Ligne 6 : Choix de vos propres catégories dès la création ! */}
          <div className="rounded-2xl border border-[#E6E4F4] bg-[#FAF9FF] p-3.5">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-[#5B3CF5]" />
                <p className="text-xs font-extrabold text-[#121526]">
                  Vos catégories de boutique ({customCategories.length}) — personnalisables à tout moment
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setCustomCategories(
                    activeUni.defaultCategories.map((c) => ({
                      name: c.fr,
                      name_ar: c.ar,
                      icon: c.icon,
                    }))
                  )
                }
                className="text-[11px] font-bold text-[#5B3CF5] hover:underline cursor-pointer"
              >
                Réinitialiser selon l&apos;univers
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {customCategories.map((cat) => (
                <span
                  key={cat.name}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#5B3CF5]/30 bg-white px-2.5 py-1.5 text-xs font-bold text-[#121526] shadow-2xs"
                >
                  <RenderCategoryIcon
                    icon={cat.icon}
                    className="h-3.5 w-3.5 text-[#5B3CF5]"
                  />
                  <span>{cat.name}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCustomCategories((prev) =>
                        prev.filter((c) => c.name !== cat.name)
                      )
                    }
                    className="ms-0.5 rounded-full p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-2.5 flex gap-2">
              <Input
                value={newCatInput}
                onChange={(e) => setNewCatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomCat();
                  }
                }}
                placeholder="Ajouter votre propre catégorie (ex: Coffrets VIP, Nouveautés, Soldes...)"
                className="h-9 rounded-xl bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomCat}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded-xl bg-[#5B3CF5] px-3 text-xs font-extrabold text-white shadow-2xs hover:bg-[#4B2CE0] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Ajouter</span>
              </button>
            </div>
          </div>

          {submitError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-700">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl px-5 text-xs font-extrabold shadow-xl transition-all hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:opacity-50 sm:h-13 sm:text-base cursor-pointer"
            style={{
              background: activeUni.buttonGradient,
              color: activeUni.buttonText,
            }}
          >
            {saving ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Lancer ma boutique (15j gratuits)</span>
              </>
            )}
          </button>
        </form>
      </Card>
    </div>
  );
}
