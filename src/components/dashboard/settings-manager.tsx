"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Save,
  Loader2,
  Upload,
  MessageCircle,
  Palette,
  Sparkles,
  Flame,
  ShieldCheck,
  Star,
  HelpCircle,
  Plus,
  Trash2,
  ExternalLink,
  Layers,
  Megaphone,
  LayoutTemplate,
  MapPin,
  Eye,
  Type,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BackgroundUniversePicker } from "./background-universe-picker";
import { DesignStylePicker } from "./design-style-picker";
import { SettingsLivePreview } from "./settings-live-preview";
import { TypographyColorStudio } from "./typography-color-studio";
import {
  STORE_COLOR_PRESETS,
  STORE_UNIVERSE_PRESETS,
  getStoreDesignStyle,
  getStoreUniverse,
  resolveStoreCustomization,
} from "@/lib/constants";
import { compressImageFile, slugify } from "@/lib/utils";
import type {
  Category,
  Product,
  Store,
  StoreCustomization,
  StoreDesignStyle,
  StoreFaqItem,
  StoreTestimonial,
  StoreTrustPillar,
} from "@/types/database";

type StudioTab =
  | "identity"
  | "typography"
  | "hero"
  | "flash_trust"
  | "catalog_spotlight"
  | "reviews_faq"
  | "contacts";

export function SettingsManager({
  store,
  categories = [],
  products = [],
}: {
  store: Store;
  userId?: string;
  categories?: Category[];
  products?: Product[];
}) {
  const router = useRouter();

  const initialUni = getStoreUniverse(
    store.theme_universe,
    store.name,
    store.primary_color
  );
  const resolved = resolveStoreCustomization(store);

  const [activeTab, setActiveTab] = useState<StudioTab>("identity");
  const [showMobilePreview, setShowMobilePreview] = useState(true);

  // Core store fields
  const [name, setName] = useState(store.name);
  const [slug, setSlug] = useState(store.slug);
  const [description, setDescription] = useState(store.description || "");
  const [descriptionAr, setDescriptionAr] = useState(store.description_ar || "");
  const [logoUrl, setLogoUrl] = useState<string | null>(store.logo_url || null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(
    store.banner_url || null
  );
  const [themeUniverse, setThemeUniverse] = useState(initialUni.id);
  const [primaryColor, setPrimaryColor] = useState(
    store.primary_color || initialUni.defaultAccent
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    store.whatsapp_number?.replace(/^216/, "") || ""
  );
  const [whatsappTemplate, setWhatsappTemplate] = useState(
    store.whatsapp_template || ""
  );
  const [instagramUrl, setInstagramUrl] = useState(store.instagram_url || "");
  const [facebookUrl, setFacebookUrl] = useState(store.facebook_url || "");

  // Full StoreCustomization state
  const [custom, setCustom] = useState<StoreCustomization>({
    ...resolved,
  });

  const [uploading, setUploading] = useState<"logo" | "banner" | null>(null);
  const [saving, setSaving] = useState(false);

  function updateCustom<K extends keyof StoreCustomization>(
    key: K,
    value: StoreCustomization[K]
  ) {
    setCustom((prev) => ({ ...prev, [key]: value }));
  }

  async function uploadAsset(file: File, kind: "logo" | "banner") {
    setUploading(kind);
    try {
      const compressed = await compressImageFile(
        file,
        kind === "logo" ? 512 : 1400,
        0.84
      );
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("kind", kind);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'upload");
        return;
      }

      if (kind === "logo") setLogoUrl(data.url);
      else setBannerUrl(data.url);
      toast.success("Image enregistrée !");
    } finally {
      setUploading(null);
    }
  }

  function handleSelectUniverse(uniId: string) {
    setThemeUniverse(uniId);
    const preset = STORE_UNIVERSE_PRESETS.find((u) => u.id === uniId);
    if (preset) {
      setPrimaryColor(preset.defaultAccent);
      setCustom((prev) => ({
        ...prev,
        hero_title_fr: preset.heroTitleFr,
        hero_accent_fr: preset.heroAccentFr,
        hero_title_ar: preset.heroTitleAr,
        hero_accent_ar: preset.heroAccentAr,
        category_heading_fr: preset.categoryHeadingFr,
        category_heading_ar: preset.categoryHeadingAr,
        spotlight_title_fr: preset.spotlightTitleFr,
        spotlight_sub_fr: preset.spotlightSubFr,
        spotlight_title_ar: preset.spotlightTitleAr,
        spotlight_sub_ar: preset.spotlightSubAr,
      }));
    }
  }

  function updateTrustPillar(
    idx: number,
    field: keyof StoreTrustPillar,
    val: string
  ) {
    const list = [...(custom.trust_pillars || resolved.trust_pillars)];
    list[idx] = { ...list[idx], [field]: val };
    updateCustom("trust_pillars", list);
  }

  function addTestimonial() {
    const list: StoreTestimonial[] = [
      ...(custom.testimonials || resolved.testimonials),
      {
        id: `rev-${Date.now()}`,
        customer_name: "Nouveau Client",
        city: "Tunis",
        rating: 5,
        comment_fr: "Très satisfait de ma commande, livraison rapide et produit top !",
        comment_ar: "منتج رائع وتوصيل سريع جداً، شكراً لكم!",
        product_name: "Commande vérifiée",
      },
    ];
    updateCustom("testimonials", list);
  }

  function updateTestimonial(
    idx: number,
    field: keyof StoreTestimonial,
    val: string | number
  ) {
    const list = [...(custom.testimonials || resolved.testimonials)];
    list[idx] = { ...list[idx], [field]: val };
    updateCustom("testimonials", list);
  }

  function removeTestimonial(idx: number) {
    const list = (custom.testimonials || resolved.testimonials).filter(
      (_, i) => i !== idx
    );
    updateCustom("testimonials", list);
  }

  function addFaq() {
    const list: StoreFaqItem[] = [
      ...(custom.faqs || resolved.faqs),
      {
        id: `faq-${Date.now()}`,
        question_fr: "Nouvelle question fréquente ?",
        question_ar: "سؤال جديد؟",
        answer_fr: "Réponse détaillée pour vos clients.",
        answer_ar: "إجابة واضحة لحرفائك.",
      },
    ];
    updateCustom("faqs", list);
  }

  function updateFaq(idx: number, field: keyof StoreFaqItem, val: string) {
    const list = [...(custom.faqs || resolved.faqs)];
    list[idx] = { ...list[idx], [field]: val };
    updateCustom("faqs", list);
  }

  function removeFaq(idx: number) {
    const list = (custom.faqs || resolved.faqs).filter((_, i) => i !== idx);
    updateCustom("faqs", list);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          description_ar: descriptionAr,
          logo_url: logoUrl,
          banner_url: bannerUrl,
          primary_color: primaryColor,
          theme_universe: themeUniverse,
          whatsapp_number: whatsappNumber,
          whatsapp_template: whatsappTemplate,
          instagram_url: instagramUrl,
          facebook_url: facebookUrl,
          customization: custom,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur sauvegarde");
        return;
      }
      toast.success("Toute votre boutique a été mise à jour avec succès !");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const tabs: { id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "identity", label: "1. Identité & Design", icon: Palette },
    { id: "typography", label: "2. Écriture & Couleurs", icon: Type },
    { id: "hero", label: "3. Annonce & Hero", icon: Megaphone },
    { id: "flash_trust", label: "4. Vente Flash & Garanties", icon: Flame },
    { id: "catalog_spotlight", label: "5. Catalogue & Spotlight", icon: LayoutTemplate },
    { id: "reviews_faq", label: "6. Avis Clients & FAQ", icon: Star },
    { id: "contacts", label: "7. Réseaux, Maps & Infos", icon: MapPin },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Top Sticky Studio Header */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-[#16192C] sm:text-2xl">
              Studio de Personnalisation Intégrale
            </h1>
            <span className="rounded-full bg-[#F2EEFF] px-2.5 py-0.5 text-[10px] font-extrabold text-[#5B3CF5]">
              100% Modifiable
            </span>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            Modifiez chaque texte, bannière, section, offre flash, avis clients, FAQ et couleur de votre boutique.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowMobilePreview((v) => !v)}
            className="h-10 rounded-xl text-xs font-bold xl:hidden"
          >
            <Eye className="h-3.5 w-3.5 text-[#5B3CF5]" />
            <span>{showMobilePreview ? "Masquer aperçu" : "Aperçu direct"}</span>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            asChild
            className="h-10 rounded-xl text-xs font-bold"
          >
            <Link href="/dashboard/categories">
              <Layers className="h-3.5 w-3.5 text-[#5B3CF5]" />
              <span>Mes Catégories</span>
            </Link>
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            asChild
            className="h-10 rounded-xl text-xs font-bold"
          >
            <Link href={`/${slug}`} target="_blank">
              <ExternalLink className="h-3.5 w-3.5 text-[#5B3CF5]" />
              <span>Voir ma boutique</span>
            </Link>
          </Button>

          <Button
            type="submit"
            disabled={saving}
            className="boutiki-pro-gradient h-10 rounded-xl border-0 px-4 text-xs font-extrabold text-white sm:text-sm"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Enregistrer tout
          </Button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-2xl border px-3.5 py-2.5 text-xs font-extrabold transition-all cursor-pointer ${
                active
                  ? "border-[#16192C] bg-[#16192C] text-white shadow-md"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SPLIT LIVE STUDIO: Controls (Left) + Real-Time Interactive Storefront Preview (Right) */}
      <div className="grid items-start gap-6 xl:grid-cols-12">
        {/* Mobile/Tablet Real-Time Preview (above controls when enabled) */}
        {showMobilePreview && (
          <div className="xl:hidden">
            <SettingsLivePreview
              draftStore={{
                name,
                slug,
                description,
                description_ar: descriptionAr,
                logo_url: logoUrl,
                banner_url: bannerUrl,
                primary_color: primaryColor,
                theme_universe: themeUniverse,
                free_delivery_threshold: store.free_delivery_threshold,
                customization: custom,
              }}
              activeTab={activeTab}
              categories={categories}
              products={products}
            />
          </div>
        )}

        <div className="space-y-6 xl:col-span-7">
          {/* TAB 1: DESIGN, BACKGROUNDS, LIFESTYLE & IDENTITÉ */}
          {activeTab === "identity" && (
            <div className="space-y-6">
              {/* ÉTAPE 1 : BACKGROUNDS CLASSÉS PAR CATÉGORIE AVEC SYMBOLES */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16192C] text-[10px] font-black text-white">
                    1
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Ambiance &amp; Background de la boutique
                  </span>
                </div>
                <BackgroundUniversePicker
                  value={themeUniverse}
                  onChange={handleSelectUniverse}
                  title={`Backgrounds Pro par Catégorie (${STORE_UNIVERSE_PRESETS.length} thèmes)`}
                />
              </div>

              {/* ÉTAPE 2 : STYLE DESIGN & LIFESTYLE CLASSÉS PAR CATÉGORIE */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16192C] text-[10px] font-black text-white">
                    2
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Style Design &amp; Lifestyle du site
                  </span>
                </div>
                <DesignStylePicker
                  value={
                    (custom.design_style as StoreDesignStyle) ||
                    getStoreDesignStyle(null, themeUniverse).id
                  }
                  onChange={(styleId) => {
                    const preset = getStoreDesignStyle(styleId, themeUniverse);
                    setCustom((prev) => ({
                      ...prev,
                      design_style: styleId,
                      hero_layout: preset.defaultHeroLayout,
                    }));
                  }}
                  themeUniverse={themeUniverse}
                  primaryColor={primaryColor}
                />
              </div>

              {/* ÉTAPE 3 : IDENTITÉ & SLOGAN */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16192C] text-[10px] font-black text-white">
                    3
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Identité &amp; Slogan de la boutique
                  </span>
                </div>
                <Card className="rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-base">
                      Nom, lien &amp; description
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label>Nom de la boutique *</Label>
                        <Input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label>Lien unique (slug) *</Label>
                        <Input
                          required
                          dir="ltr"
                          value={slug}
                          onChange={(e) => setSlug(slugify(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label>Description / Slogan (Français)</Label>
                      <Textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Slogan affiché sous le nom et dans l'aperçu de votre boutique"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Description / Slogan (Arabe)</Label>
                      <Textarea
                        dir="rtl"
                        value={descriptionAr}
                        onChange={(e) => setDescriptionAr(e.target.value)}
                        placeholder="وصف المتجر بالعربية"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* ÉTAPE 4 : LOGO, BANNIÈRE & COULEUR SUR MESURE */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 px-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#16192C] text-[10px] font-black text-white">
                    4
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Logo, Bannière &amp; Couleur principale
                  </span>
                </div>
                <Card className="rounded-3xl">
                  <CardHeader>
                    <CardTitle className="text-base">
                      Visuels &amp; Couleur sur mesure
                    </CardTitle>
                  </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Logo de la boutique</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    <div
                      className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-extrabold text-white"
                      style={{ backgroundColor: primaryColor }}
                    >
                      {logoUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={logoUrl}
                          alt="Logo"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        name.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-xs font-bold hover:bg-muted">
                      {uploading === "logo" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      Changer le logo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadAsset(f, "logo");
                        }}
                      />
                    </label>
                    {logoUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setLogoUrl(null)}
                        className="h-8 rounded-xl text-xs text-rose-600"
                      >
                        Retirer
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Image Bannière / Fond Hero</Label>
                  <div className="relative h-28 w-full overflow-hidden rounded-2xl border bg-muted">
                    {bannerUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={bannerUrl}
                        alt="Bannière"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs text-muted-foreground">
                        Aucune image de fond (utilise le dégradé de l&apos;univers)
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-3.5 py-2 text-xs font-bold hover:bg-muted">
                      {uploading === "banner" ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      Importer une bannière
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadAsset(f, "banner");
                        }}
                      />
                    </label>
                    {bannerUrl && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setBannerUrl(null)}
                        className="h-8 rounded-xl text-xs text-rose-600"
                      >
                        Retirer
                      </Button>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label>Couleur principale & Sélecteur libre</Label>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-bold">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                      />
                      <span className="font-mono text-[11px]">
                        {primaryColor}
                      </span>
                    </label>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {STORE_COLOR_PRESETS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        onClick={() => setPrimaryColor(c.value)}
                        className={`flex items-center justify-center rounded-xl border p-2 cursor-pointer ${
                          primaryColor === c.value
                            ? "border-[#16192C] ring-2 ring-[#5B3CF5]/25"
                            : "border-border"
                        }`}
                      >
                        <span
                          className="h-6 w-6 rounded-full"
                          style={{ backgroundColor: c.value }}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: ÉCRITURE, POLICES (FR/AR), DIMENSIONS & PALETTE COULEURS */}
      {activeTab === "typography" && (
        <TypographyColorStudio
          custom={custom}
          onUpdate={updateCustom}
          onPatch={(patch) => setCustom((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {/* TAB 3: BARRE D'ANNONCE & GRANDE BANNIÈRE HERO */}
      {activeTab === "hero" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Barre d'annonce */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Megaphone className="h-4.5 w-4.5 text-[#5B3CF5]" />
                <span>Barre d&apos;annonce tout en haut</span>
              </CardTitle>
              <Switch
                checked={custom.show_announcement ?? true}
                onCheckedChange={(v) => updateCustom("show_announcement", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Message principal à gauche (Français)
                </Label>
                <Input
                  value={custom.announcement_text_fr || ""}
                  onChange={(e) =>
                    updateCustom("announcement_text_fr", e.target.value)
                  }
                  placeholder="Ex: Livraison offerte dès 99 TND"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Message principal à gauche (Arabe)
                </Label>
                <Input
                  dir="rtl"
                  value={custom.announcement_text_ar || ""}
                  onChange={(e) =>
                    updateCustom("announcement_text_ar", e.target.value)
                  }
                  placeholder="توصيل مجاني ابتداءً من 99 د.ت"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Badge à droite (Français)
                </Label>
                <Input
                  value={custom.announcement_right_fr || ""}
                  onChange={(e) =>
                    updateCustom("announcement_right_fr", e.target.value)
                  }
                  placeholder="Ex: Qualité garantie 100%"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Badge à droite (Arabe)
                </Label>
                <Input
                  dir="rtl"
                  value={custom.announcement_right_ar || ""}
                  onChange={(e) =>
                    updateCustom("announcement_right_ar", e.target.value)
                  }
                  placeholder="جودة مضمونة 100%"
                />
              </div>
            </CardContent>
          </Card>

          {/* Section Hero */}
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4.5 w-4.5 text-[#5B3CF5]" />
                <span>Grande Bannière Hero de la Boutique</span>
              </CardTitle>
              <Switch
                checked={custom.show_hero ?? true}
                onCheckedChange={(v) => updateCustom("show_hero", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Disposition de la bannière Hero
                </Label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "split", label: "Split + Produit Vedette" },
                    { id: "centered", label: "Centré Éditorial" },
                    { id: "compact", label: "Compact Moderne" },
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() =>
                        updateCustom(
                          "hero_layout",
                          l.id as "split" | "centered" | "compact"
                        )
                      }
                      className={`rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
                        (custom.hero_layout || "split") === l.id
                          ? "border-[#16192C] bg-[#16192C] text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Sur-titre Badge (FR)
                  </Label>
                  <Input
                    value={custom.hero_badge_fr || ""}
                    onChange={(e) =>
                      updateCustom("hero_badge_fr", e.target.value)
                    }
                    placeholder={`✦ ${name.toUpperCase()} ✦`}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Texte du bouton d&apos;action (FR / AR)
                  </Label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <Input
                      value={custom.hero_cta_fr || ""}
                      onChange={(e) =>
                        updateCustom("hero_cta_fr", e.target.value)
                      }
                      placeholder="Découvrir la collection"
                    />
                    <Input
                      dir="rtl"
                      value={custom.hero_cta_ar || ""}
                      onChange={(e) =>
                        updateCustom("hero_cta_ar", e.target.value)
                      }
                      placeholder="اكتشف التشكيلة"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand Titre Ligne 1 (Français)
                  </Label>
                  <Input
                    value={custom.hero_title_fr || ""}
                    onChange={(e) =>
                      updateCustom("hero_title_fr", e.target.value)
                    }
                    placeholder="Ex: L'élégance"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand Titre Ligne 2 Colorée (Français)
                  </Label>
                  <Input
                    value={custom.hero_accent_fr || ""}
                    onChange={(e) =>
                      updateCustom("hero_accent_fr", e.target.value)
                    }
                    placeholder="Ex: à portée de main"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand Titre Ligne 1 (Arabe)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.hero_title_ar || ""}
                    onChange={(e) =>
                      updateCustom("hero_title_ar", e.target.value)
                    }
                    placeholder="الأناقة والفخامة"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand Titre Ligne 2 Colorée (Arabe)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.hero_accent_ar || ""}
                    onChange={(e) =>
                      updateCustom("hero_accent_ar", e.target.value)
                    }
                    placeholder="في كل قطرة"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Sous-titre Hero (Français)
                  </Label>
                  <Textarea
                    rows={2}
                    value={custom.hero_subtitle_fr || ""}
                    onChange={(e) =>
                      updateCustom("hero_subtitle_fr", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Sous-titre Hero (Arabe)
                  </Label>
                  <Textarea
                    rows={2}
                    dir="rtl"
                    value={custom.hero_subtitle_ar || ""}
                    onChange={(e) =>
                      updateCustom("hero_subtitle_ar", e.target.value)
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 3: BANNIÈRE VENTE FLASH & 4 PILIERS DE RÉASSURANCE */}
      {activeTab === "flash_trust" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Vente Flash */}
          <Card className="lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Flame className="h-4.5 w-4.5 text-rose-500" />
                <span>Bannière Vente Flash / Promo</span>
              </CardTitle>
              <Switch
                checked={custom.show_flash_sale ?? false}
                onCheckedChange={(v) => updateCustom("show_flash_sale", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-xs text-muted-foreground">
                Activez cette fonctionnalité pour afficher une bannière promotionnelle dans votre boutique avec un code promo copiable en un clic.
              </p>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Titre de l&apos;offre Flash (Français)
                </Label>
                <Input
                  value={custom.flash_title_fr || ""}
                  onChange={(e) =>
                    updateCustom("flash_title_fr", e.target.value)
                  }
                  placeholder="🔥 Offre Flash Spéciale — Stock Limité !"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Titre de l&apos;offre Flash (Arabe)
                </Label>
                <Input
                  dir="rtl"
                  value={custom.flash_title_ar || ""}
                  onChange={(e) =>
                    updateCustom("flash_title_ar", e.target.value)
                  }
                  placeholder="🔥 عرض خاص ومحدود اليوم!"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-bold">
                  Sous-titre explicatif (Français)
                </Label>
                <Input
                  value={custom.flash_subtitle_fr || ""}
                  onChange={(e) =>
                    updateCustom("flash_subtitle_fr", e.target.value)
                  }
                  placeholder="Profitez d'une remise immédiate sur votre commande"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">
                    Badge Remise (ex: -20%)
                  </Label>
                  <Input
                    value={custom.flash_discount_label || ""}
                    onChange={(e) =>
                      updateCustom("flash_discount_label", e.target.value)
                    }
                    placeholder="-20%"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">
                    Code Promo à copier (optionnel)
                  </Label>
                  <Input
                    value={custom.flash_promo_code || ""}
                    onChange={(e) =>
                      updateCustom(
                        "flash_promo_code",
                        e.target.value.toUpperCase()
                      )
                    }
                    placeholder="Ex: BIENVENUE10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4 Piliers de confiance */}
          <Card className="lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4.5 w-4.5 text-emerald-600" />
                <span>Capsule des 4 Garanties / Piliers de Confiance</span>
              </CardTitle>
              <Switch
                checked={custom.show_trust_pillars ?? true}
                onCheckedChange={(v) => updateCustom("show_trust_pillars", v)}
              />
            </CardHeader>
            <CardContent className="space-y-3">
              {(custom.trust_pillars || resolved.trust_pillars).map(
                (pillar, idx) => (
                  <div
                    key={pillar.id || idx}
                    className="grid gap-2.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-2"
                  >
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-extrabold text-slate-600">
                        Pilier #{idx + 1} — Titre & Sous-titre (FR)
                      </Label>
                      <Input
                        value={pillar.title_fr}
                        onChange={(e) =>
                          updateTrustPillar(idx, "title_fr", e.target.value)
                        }
                        placeholder="Titre FR"
                        className="h-9 bg-white text-xs font-bold"
                      />
                      <Input
                        value={pillar.sub_fr}
                        onChange={(e) =>
                          updateTrustPillar(idx, "sub_fr", e.target.value)
                        }
                        placeholder="Sous-titre FR"
                        className="h-8 bg-white text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[11px] font-extrabold text-slate-600">
                        Pilier #{idx + 1} — Titre & Sous-titre (AR)
                      </Label>
                      <Input
                        dir="rtl"
                        value={pillar.title_ar || ""}
                        onChange={(e) =>
                          updateTrustPillar(idx, "title_ar", e.target.value)
                        }
                        placeholder="العنوان بالعربية"
                        className="h-9 bg-white text-xs font-bold"
                      />
                      <Input
                        dir="rtl"
                        value={pillar.sub_ar || ""}
                        onChange={(e) =>
                          updateTrustPillar(idx, "sub_ar", e.target.value)
                        }
                        placeholder="الوصف القصير بالعربية"
                        className="h-8 bg-white text-xs"
                      />
                    </div>
                  </div>
                )
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 4: CATALOGUE, CATÉGORIES & CARTE ÉDITORIALE SPOTLIGHT */}
      {activeTab === "catalog_spotlight" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="text-base">
                Section Catégories & Affichage des Produits
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Petit label au-dessus (FR)
                  </Label>
                  <Input
                    value={custom.category_label_fr || ""}
                    onChange={(e) =>
                      updateCustom("category_label_fr", e.target.value)
                    }
                    placeholder="NOS CATÉGORIES"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Petit label au-dessus (AR)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.category_label_ar || ""}
                    onChange={(e) =>
                      updateCustom("category_label_ar", e.target.value)
                    }
                    placeholder="تصنيفات المتجر"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand titre des catégories (FR)
                  </Label>
                  <Input
                    value={custom.category_heading_fr || ""}
                    onChange={(e) =>
                      updateCustom("category_heading_fr", e.target.value)
                    }
                    placeholder="Ex: Trouvez votre parfum"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Grand titre des catégories (AR)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.category_heading_ar || ""}
                    onChange={(e) =>
                      updateCustom("category_heading_ar", e.target.value)
                    }
                    placeholder="اختر عطرك المفضل"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Texte du bouton sur les cartes (FR)
                  </Label>
                  <Input
                    value={custom.card_cta_fr || ""}
                    onChange={(e) =>
                      updateCustom("card_cta_fr", e.target.value)
                    }
                    placeholder="Par défaut : Ajouter au panier"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Texte du bouton sur les cartes (AR)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.card_cta_ar || ""}
                    onChange={(e) =>
                      updateCustom("card_cta_ar", e.target.value)
                    }
                    placeholder="أضف إلى السلة"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">
                    Colonnes de produits sur grand écran
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    {([3, 4, 5] as const).map((cols) => (
                      <button
                        key={cols}
                        type="button"
                        onClick={() =>
                          updateCustom("grid_columns_desktop", cols)
                        }
                        className={`rounded-xl border py-2 text-xs font-bold cursor-pointer ${
                          (custom.grid_columns_desktop || 5) === cols
                            ? "border-[#16192C] bg-[#16192C] text-white"
                            : "border-slate-200 bg-white text-slate-700"
                        }`}
                      >
                        {cols} colonnes
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-2xl border p-3">
                  <div>
                    <p className="text-xs font-bold">Étoiles & Avis sur cartes</p>
                    <p className="text-[11px] text-muted-foreground">
                      Afficher la note ★ 4.9 sur chaque produit
                    </p>
                  </div>
                  <Switch
                    checked={custom.show_product_ratings ?? true}
                    onCheckedChange={(v) =>
                      updateCustom("show_product_ratings", v)
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Carte Éditoriale Spotlight */}
          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="text-base">
                Carte Éditoriale / Spotlight dans la grille
              </CardTitle>
              <Switch
                checked={custom.show_spotlight ?? true}
                onCheckedChange={(v) => updateCustom("show_spotlight", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Titre Spotlight (Français)
                  </Label>
                  <Input
                    value={custom.spotlight_title_fr || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_title_fr", e.target.value)
                    }
                    placeholder="Ex: L'art du parfum"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Titre Spotlight (Arabe)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.spotlight_title_ar || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_title_ar", e.target.value)
                    }
                    placeholder="فن العطور الفاخرة"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Texte Spotlight (Français)
                  </Label>
                  <Textarea
                    rows={2}
                    value={custom.spotlight_sub_fr || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_sub_fr", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Texte Spotlight (Arabe)
                  </Label>
                  <Textarea
                    rows={2}
                    dir="rtl"
                    value={custom.spotlight_sub_ar || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_sub_ar", e.target.value)
                    }
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Bouton Spotlight (FR)
                  </Label>
                  <Input
                    value={custom.spotlight_cta_fr || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_cta_fr", e.target.value)
                    }
                    placeholder="Nous contacter"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs font-bold">
                    Bouton Spotlight (AR)
                  </Label>
                  <Input
                    dir="rtl"
                    value={custom.spotlight_cta_ar || ""}
                    onChange={(e) =>
                      updateCustom("spotlight_cta_ar", e.target.value)
                    }
                    placeholder="تواصل معنا"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 5: AVIS CLIENTS & FAQ BOUTIQUE */}
      {activeTab === "reviews_faq" && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Avis Clients */}
          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-500" />
                <span>Section Avis & Témoignages Clients</span>
              </CardTitle>
              <Switch
                checked={custom.show_testimonials ?? true}
                onCheckedChange={(v) => updateCustom("show_testimonials", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Input
                  value={custom.testimonials_title_fr || ""}
                  onChange={(e) =>
                    updateCustom("testimonials_title_fr", e.target.value)
                  }
                  placeholder="Titre FR (ex: Avis de nos clients)"
                />
                <Input
                  dir="rtl"
                  value={custom.testimonials_title_ar || ""}
                  onChange={(e) =>
                    updateCustom("testimonials_title_ar", e.target.value)
                  }
                  placeholder="آراء حرفائنا"
                />
              </div>

              <div className="space-y-3">
                {(custom.testimonials || resolved.testimonials).map(
                  (rev, idx) => (
                    <div
                      key={rev.id || idx}
                      className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="grid flex-1 grid-cols-3 gap-2">
                          <Input
                            value={rev.customer_name}
                            onChange={(e) =>
                              updateTestimonial(
                                idx,
                                "customer_name",
                                e.target.value
                              )
                            }
                            placeholder="Nom client"
                            className="h-8 bg-white text-xs font-bold"
                          />
                          <Input
                            value={rev.city || ""}
                            onChange={(e) =>
                              updateTestimonial(idx, "city", e.target.value)
                            }
                            placeholder="Ville (ex: Tunis)"
                            className="h-8 bg-white text-xs"
                          />
                          <Input
                            value={rev.product_name || ""}
                            onChange={(e) =>
                              updateTestimonial(
                                idx,
                                "product_name",
                                e.target.value
                              )
                            }
                            placeholder="Badge / Produit"
                            className="h-8 bg-white text-xs"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => removeTestimonial(idx)}
                          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <Textarea
                        rows={2}
                        value={rev.comment_fr}
                        onChange={(e) =>
                          updateTestimonial(idx, "comment_fr", e.target.value)
                        }
                        placeholder="Commentaire du client (FR)"
                        className="bg-white text-xs"
                      />
                    </div>
                  )
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addTestimonial}
                className="w-full rounded-xl text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter un témoignage client
              </Button>
            </CardContent>
          </Card>

          {/* FAQ Boutique */}
          <Card className="lg:col-span-6">
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle className="flex items-center gap-2 text-base">
                <HelpCircle className="h-4.5 w-4.5 text-[#5B3CF5]" />
                <span>Questions Fréquentes (FAQ) de la Boutique</span>
              </CardTitle>
              <Switch
                checked={custom.show_faq ?? true}
                onCheckedChange={(v) => updateCustom("show_faq", v)}
              />
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2.5 sm:grid-cols-2">
                <Input
                  value={custom.faq_title_fr || ""}
                  onChange={(e) => updateCustom("faq_title_fr", e.target.value)}
                  placeholder="Titre FAQ (FR)"
                />
                <Input
                  dir="rtl"
                  value={custom.faq_title_ar || ""}
                  onChange={(e) => updateCustom("faq_title_ar", e.target.value)}
                  placeholder="الأسئلة الشائعة"
                />
              </div>

              <div className="space-y-3">
                {(custom.faqs || resolved.faqs).map((faq, idx) => (
                  <div
                    key={faq.id || idx}
                    className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Input
                        value={faq.question_fr}
                        onChange={(e) =>
                          updateFaq(idx, "question_fr", e.target.value)
                        }
                        placeholder="Question (FR)"
                        className="h-8 flex-1 bg-white text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => removeFaq(idx)}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <Textarea
                      rows={2}
                      value={faq.answer_fr}
                      onChange={(e) =>
                        updateFaq(idx, "answer_fr", e.target.value)
                      }
                      placeholder="Réponse (FR)"
                      className="bg-white text-xs"
                    />
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addFaq}
                className="w-full rounded-xl text-xs font-bold"
              >
                <Plus className="h-3.5 w-3.5" />
                Ajouter une question / réponse
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* TAB 6: CONTACTS, RÉSEAUX SOCIAUX, ADRESSE MAPS & INFOS BOUTIQUE */}
      {activeTab === "contacts" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <MessageCircle className="h-5 w-5 text-[#25D366]" />
                WhatsApp, Réseaux Sociaux & Coordonnées
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Numéro WhatsApp (+216) *</Label>
                  <div className="flex items-center" dir="ltr">
                    <span className="inline-flex h-10 items-center rounded-s-xl border border-e-0 bg-muted px-3 text-xs font-bold">
                      +216
                    </span>
                    <Input
                      required
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      className="h-10 rounded-s-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>Téléphone d&apos;appel direct (optionnel)</Label>
                  <Input
                    value={custom.phone_contact || ""}
                    onChange={(e) =>
                      updateCustom("phone_contact", e.target.value)
                    }
                    placeholder="Ex: +216 98 123 456"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>Instagram</Label>
                  <Input
                    value={instagramUrl}
                    onChange={(e) => setInstagramUrl(e.target.value)}
                    placeholder="https://instagram.com/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Facebook</Label>
                  <Input
                    value={facebookUrl}
                    onChange={(e) => setFacebookUrl(e.target.value)}
                    placeholder="https://facebook.com/..."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>TikTok</Label>
                  <Input
                    value={custom.tiktok_url || ""}
                    onChange={(e) => updateCustom("tiktok_url", e.target.value)}
                    placeholder="https://tiktok.com/@..."
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Email de contact (optionnel)</Label>
                  <Input
                    value={custom.email_contact || ""}
                    onChange={(e) =>
                      updateCustom("email_contact", e.target.value)
                    }
                    placeholder="contact@maboutique.tn"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Horaires d&apos;ouverture (FR)</Label>
                  <Input
                    value={custom.opening_hours_fr || ""}
                    onChange={(e) =>
                      updateCustom("opening_hours_fr", e.target.value)
                    }
                    placeholder="Lun - Sam : 09h00 - 20h00"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Adresse physique / Showroom (optionnel)</Label>
                  <Input
                    value={custom.physical_address || ""}
                    onChange={(e) =>
                      updateCustom("physical_address", e.target.value)
                    }
                    placeholder="Ex: Les Berges du Lac 2, Tunis"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Lien Google Maps (optionnel)</Label>
                  <Input
                    value={custom.google_maps_url || ""}
                    onChange={(e) =>
                      updateCustom("google_maps_url", e.target.value)
                    }
                    placeholder="https://maps.google.com/..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="text-base">
                À propos, Politique de retour & Modèle WhatsApp
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Histoire / À propos de la boutique (FR)</Label>
                <Textarea
                  rows={2}
                  value={custom.about_story_fr || ""}
                  onChange={(e) =>
                    updateCustom("about_story_fr", e.target.value)
                  }
                  placeholder="Présentez votre marque et votre savoir-faire..."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Politique d&apos;échange & retour (FR)</Label>
                <Input
                  value={custom.return_policy_fr || ""}
                  onChange={(e) =>
                    updateCustom("return_policy_fr", e.target.value)
                  }
                  placeholder="Échange garanti sous 48h après réception."
                />
              </div>

              <div className="space-y-1.5">
                <Label>Note de pied de page / Copyright (FR)</Label>
                <Input
                  value={custom.footer_note_fr || ""}
                  onChange={(e) =>
                    updateCustom("footer_note_fr", e.target.value)
                  }
                />
              </div>

              <div className="space-y-1.5">
                <Label>Modèle de message WhatsApp personnalisé</Label>
                <Textarea
                  rows={5}
                  value={whatsappTemplate}
                  onChange={(e) => setWhatsappTemplate(e.target.value)}
                  className="font-mono text-xs"
                />
                <p className="text-[11px] text-muted-foreground">
                  Variables disponibles : <code>{"{store_name}"}</code>,{" "}
                  <code>{"{order_number}"}</code>, <code>{"{items}"}</code>,{" "}
                  <code>{"{subtotal}"}</code>, <code>{"{delivery_fee}"}</code>,{" "}
                  <code>{"{total}"}</code>, <code>{"{customer_name}"}</code>,{" "}
                  <code>{"{customer_phone}"}</code>, <code>{"{address}"}</code>,{" "}
                  <code>{"{governorate}"}</code>.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
        </div>

        {/* Desktop Sticky Real-Time Storefront Preview */}
        <div className="hidden xl:sticky xl:top-20 xl:col-span-5 xl:block">
          <SettingsLivePreview
            draftStore={{
              name,
              slug,
              description,
              description_ar: descriptionAr,
              logo_url: logoUrl,
              banner_url: bannerUrl,
              primary_color: primaryColor,
              theme_universe: themeUniverse,
              free_delivery_threshold: store.free_delivery_threshold,
              customization: custom,
            }}
            activeTab={activeTab}
            categories={categories}
            products={products}
          />
        </div>
      </div>
    </form>
  );
}
