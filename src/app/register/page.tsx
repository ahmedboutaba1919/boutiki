"use client";

import { useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  User,
  Mail,
  Lock,
  ArrowRight,
  Loader2,
  Gift,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BackgroundUniversePicker } from "@/components/dashboard/background-universe-picker";
import { DesignStylePicker } from "@/components/dashboard/design-style-picker";
import {
  STORE_UNIVERSE_PRESETS,
  getStoreDesignStyle,
} from "@/lib/constants";
import { siteConfig } from "@/config/site";
import type { StoreDesignStyle } from "@/types/database";

export default function RegisterPage() {
  const locale = useLocale();
  const isAr = locale === "ar";
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedUniverse, setSelectedUniverse] = useState("parfum_oud_luxe");
  const [selectedStyle, setSelectedStyle] =
    useState<StoreDesignStyle>("luxe_maison");
  const [loading, setLoading] = useState(false);

  const activePreset =
    STORE_UNIVERSE_PRESETS.find((u) => u.id === selectedUniverse) ||
    STORE_UNIVERSE_PRESETS[0];

  function handleSelectUniverse(uniId: string) {
    setSelectedUniverse(uniId);
    setSelectedStyle(getStoreDesignStyle(null, uniId).id);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Le mot de passe doit contenir au moins 6 caractères");
      return;
    }

    setLoading(true);
    try {
      try {
        localStorage.setItem("BOUTIKI_SELECTED_UNIVERSE", selectedUniverse);
        localStorage.setItem("BOUTIKI_SELECTED_STYLE", selectedStyle);
      } catch {
        // ignore storage errors
      }

      const supabase = createClient();
      if (!supabase) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fullName: fullName.trim(),
            email: email.trim(),
            password,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Impossible de créer votre compte");
          setLoading(false);
          return;
        }
        toast.success("Compte personnel créé ! Bienvenue dans votre dashboard.");
        window.location.assign(data.redirectTo || "/dashboard");
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
            theme_universe: selectedUniverse,
          },
        },
      });

      if (error) {
        const msg = /failed to fetch/i.test(error.message || "")
          ? "Impossible de joindre le serveur Supabase (vérifiez votre connexion ou restaurez votre projet dans Supabase)."
          : error.message;
        toast.error(msg);
        setLoading(false);
        return;
      }

      if (!data.session) {
        toast.success(
          "Compte créé ! Vérifiez votre boîte email pour confirmer votre compte, puis connectez-vous."
        );
        window.location.assign("/login");
        return;
      }

      toast.success("Compte créé ! Créez maintenant votre boutique.");
      window.location.assign("/dashboard");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      toast.error(
        /failed to fetch/i.test(raw)
          ? "Impossible de joindre le serveur Supabase (vérifiez votre connexion ou restaurez votre projet dans Supabase)."
          : "Erreur lors de la création du compte"
      );
      setLoading(false);
    }
  }

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col justify-between px-3.5 py-5 sm:px-6">
      <div className="mx-auto flex w-full max-w-2xl items-center justify-between">
        <BoutikiLogo size="md" />
        <LanguageSwitcher compact />
      </div>

      <main className="mx-auto my-5 w-full max-w-2xl">
        <div className="rounded-[28px] border border-white/80 bg-white/75 p-1.5 shadow-[0_24px_60px_-15px_rgba(20,23,42,0.12)] backdrop-blur-xl">
          <div className="rounded-3xl border border-[#E6E4F4] bg-white p-4 sm:p-7">
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
              <Gift className="h-3.5 w-3.5" />
              {t("freeDaysBadge", { days: siteConfig.plans.free.trialDays })}
            </div>

            <h1 className="text-xl font-extrabold tracking-tight text-[#0B0E1D] sm:text-2xl">
              {t("vendorAccountTitle")}
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {t("vendorAccountSubtitle", {
                days: siteConfig.plans.free.trialDays,
              })}
            </p>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Ligne 1 : Nom + Email */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">{t("fullName")}</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                    <Input
                      id="fullName"
                      type="text"
                      required
                      placeholder="Ex : Ahmed Ben Ali"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-11 rounded-2xl ps-10"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="email">{t("email")}</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="vous@exemple.tn"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-11 rounded-2xl ps-10"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="password">{t("password")}</Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Minimum 6 caractères"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 rounded-2xl ps-10"
                  />
                </div>
              </div>

              {/* SÉLECTEUR DE BACKGROUNDS CLASSÉS PAR CATÉGORIE (28 thèmes sans photo de personne) */}
              <BackgroundUniversePicker
                value={selectedUniverse}
                onChange={handleSelectUniverse}
                isAr={isAr}
                compact
              />

              {/* CHOIX DU DESIGN STYLE DU SITE */}
              <DesignStylePicker
                value={selectedStyle}
                onChange={setSelectedStyle}
                themeUniverse={selectedUniverse}
                primaryColor={activePreset.defaultAccent}
                isAr={isAr}
                compact
              />

              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-muted/40 p-2.5 text-[11px] font-medium text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t("privateAccountBadge")}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  {t("noCardBadge")}
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="h-12 w-full rounded-2xl text-base font-extrabold"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    {t("registerBtn")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-4 text-center text-sm text-muted-foreground">
              {t("hasAccount")}{" "}
              <Link
                href="/login"
                className="font-bold text-[#5B3CF5] hover:underline"
              >
                {tCommon("login")}
              </Link>
            </div>
          </div>
        </div>
      </main>

      <div className="text-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-[#5B3CF5]">
          ← {tCommon("home")}
        </Link>
      </div>
    </div>
  );
}
