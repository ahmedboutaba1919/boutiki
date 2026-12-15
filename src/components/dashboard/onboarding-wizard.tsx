"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Store,
  Palette,
  MessageCircle,
  Check,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { BoutikiLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { STORE_COLOR_PRESETS } from "@/lib/constants";
import { compressImageFile, slugify } from "@/lib/utils";
import type { Store as StoreType } from "@/types/database";

export function OnboardingWizard({
  initialStore,
}: {
  initialStore: StoreType | null;
  userId?: string;
}) {
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const [name, setName] = useState(initialStore?.name || "");
  const [slug, setSlug] = useState(initialStore?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialStore?.slug));
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    available: boolean;
    reason?: string | null;
  }>({ checking: false, available: true });
  const [description, setDescription] = useState(initialStore?.description || "");

  const [primaryColor, setPrimaryColor] = useState(
    initialStore?.primary_color || "#5B3CF5"
  );
  const [logoUrl, setLogoUrl] = useState<string | null>(
    initialStore?.logo_url || null
  );
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [whatsappNumber, setWhatsappNumber] = useState(
    initialStore?.whatsapp_number?.replace(/^216/, "") || ""
  );
  const [instagramUrl, setInstagramUrl] = useState(
    initialStore?.instagram_url || ""
  );
  const [facebookUrl, setFacebookUrl] = useState(
    initialStore?.facebook_url || ""
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!slugTouched && name) {
      setSlug(slugify(name));
    }
  }, [name, slugTouched]);

  useEffect(() => {
    if (!slug || slug.length < 3) {
      setSlugStatus({
        checking: false,
        available: false,
        reason: "Minimum 3 caractères",
      });
      return;
    }

    const timer = setTimeout(async () => {
      setSlugStatus({ checking: true, available: true });
      try {
        const res = await fetch(
          `/api/slug-check?slug=${encodeURIComponent(slug)}&excludeStoreId=${
            initialStore?.id || ""
          }`
        );
        const data = await res.json();
        setSlugStatus({
          checking: false,
          available: Boolean(data.available),
          reason: data.reason,
        });
      } catch {
        setSlugStatus({ checking: false, available: true });
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [slug, initialStore?.id]);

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

  async function handleFinish() {
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          primary_color: primaryColor,
          logo_url: logoUrl,
          whatsapp_number: whatsappNumber,
          instagram_url: instagramUrl,
          facebook_url: facebookUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Vérifiez vos informations");
        return;
      }
      toast.success("Votre boutique est en ligne ! 🎉");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <BoutikiLogo size="md" />

      <div className="mt-6 w-full max-w-lg rounded-3xl border border-border/80 bg-white p-6 shadow-xl sm:p-8">
        {/* Progress Steps */}
        <div className="mb-6 flex items-center justify-between">
          {[
            { num: 1, icon: Store, label: "Identité" },
            { num: 2, icon: Palette, label: "Style" },
            { num: 3, icon: MessageCircle, label: "WhatsApp" },
          ].map((s) => {
            const Icon = s.icon;
            const done = step > s.num;
            const active = step === s.num;
            return (
              <div key={s.num} className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-bold transition-all ${
                    active || done
                      ? "bg-[#5B3CF5] text-white shadow-md shadow-[#5B3CF5]/25"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {done ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                </span>
                <span
                  className={`text-xs font-bold ${
                    active ? "text-[#5B3CF5]" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <h1 className="text-xl font-extrabold text-[#16192C] sm:text-2xl">
          {t("onboardingTitle")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("onboardingSubtitle")}
        </p>

        {/* STEP 1: Store Name + Unique Slug */}
        {step === 1 && (
          <div className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="storeName">Nom de votre boutique *</Label>
              <Input
                id="storeName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Artisanat Aschi"
                className="h-12"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="storeSlug">Lien unique de votre boutique *</Label>
              <div className="flex items-center" dir="ltr">
                <span className="inline-flex h-12 items-center rounded-s-xl border border-e-0 bg-muted px-3 text-xs font-semibold text-muted-foreground">
                  boutiki.tn/
                </span>
                <Input
                  id="storeSlug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  placeholder="ma-boutique"
                  className="h-12 rounded-s-none"
                />
              </div>
              {slug && (
                <p
                  className={`text-xs font-semibold ${
                    slugStatus.checking
                      ? "text-muted-foreground"
                      : slugStatus.available
                        ? "text-emerald-600"
                        : "text-rose-600"
                  }`}
                >
                  {slugStatus.checking
                    ? "Vérification..."
                    : slugStatus.available
                      ? "✓ Ce lien est disponible !"
                      : slugStatus.reason || "Indisponible"}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="desc">Courte description</Label>
              <Textarea
                id="desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex : Pièces uniques faites main en Tunisie..."
              />
            </div>

            <Button
              size="lg"
              disabled={!name.trim() || !slugStatus.available || slugStatus.checking}
              onClick={() => setStep(2)}
              className="mt-2 h-12 w-full rounded-2xl"
            >
              Continuer
              <ArrowRight className="h-4 w-4 rtl:rotate-180" />
            </Button>
          </div>
        )}

        {/* STEP 2: Logo + Brand Primary Color */}
        {step === 2 && (
          <div className="mt-6 space-y-5">
            <div className="space-y-2">
              <Label>Logo de votre boutique (optionnel)</Label>
              <div className="flex items-center gap-4">
                <div
                  className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-lg font-extrabold text-white shadow-sm"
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
                    name.slice(0, 2).toUpperCase() || "BK"
                  )}
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-muted">
                  {uploadingLogo ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Importer un logo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoUpload}
                  />
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Couleur principale de la boutique</Label>
              <div className="grid grid-cols-4 gap-2.5">
                {STORE_COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => setPrimaryColor(preset.value)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-xs font-semibold transition-all cursor-pointer ${
                      primaryColor === preset.value
                        ? "border-[#16192C] ring-2 ring-[#5B3CF5]/25"
                        : "border-border"
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-full shadow-xs"
                      style={{ backgroundColor: preset.value }}
                    />
                    <span className="truncate max-w-full text-[11px]">
                      {preset.name.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setStep(1)}
                className="h-12 flex-1 rounded-2xl"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
                Retour
              </Button>
              <Button
                size="lg"
                onClick={() => setStep(3)}
                className="h-12 flex-1 rounded-2xl"
              >
                Continuer
                <ArrowRight className="h-4 w-4 rtl:rotate-180" />
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: WhatsApp + Socials */}
        {step === 3 && (
          <div className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="wa">Numéro WhatsApp tunisien (pour les commandes) *</Label>
              <div className="flex items-center" dir="ltr">
                <span className="inline-flex h-12 items-center rounded-s-xl border border-e-0 bg-muted px-3.5 text-sm font-bold">
                  +216
                </span>
                <Input
                  id="wa"
                  type="tel"
                  inputMode="numeric"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="98 123 456"
                  className="h-12 rounded-s-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="ig">Lien Instagram (optionnel)</Label>
              <Input
                id="ig"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://instagram.com/ma.boutique"
                className="h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fb">Lien Facebook (optionnel)</Label>
              <Input
                id="fb"
                value={facebookUrl}
                onChange={(e) => setFacebookUrl(e.target.value)}
                placeholder="https://facebook.com/ma.boutique"
                className="h-11"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                size="lg"
                onClick={() => setStep(2)}
                className="h-12 rounded-2xl px-5"
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              </Button>
              <Button
                size="lg"
                disabled={saving || whatsappNumber.replace(/\D/g, "").length < 8}
                onClick={handleFinish}
                className="h-12 flex-1 rounded-2xl"
              >
                {saving ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Lancer ma boutique 🚀
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
