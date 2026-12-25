"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Email ou mot de passe incorrect");
          setLoading(false);
          return;
        }
        toast.success(`Bienvenue ${data.user.full_name} !`);
        // Navigation complète immédiate pour ouvrir directement le dashboard avec le cookie de session
        window.location.assign(data.redirectTo || "/dashboard");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const msg = /failed to fetch/i.test(error.message || "")
          ? "Impossible de joindre le serveur Supabase (vérifiez votre connexion ou restaurez votre projet dans Supabase)."
          : error.message || "Email ou mot de passe incorrect";
        toast.error(msg);
        setLoading(false);
        return;
      }

      toast.success("Connexion réussie !");
      window.location.assign("/dashboard");
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";
      toast.error(
        /failed to fetch/i.test(raw)
          ? "Impossible de joindre le serveur Supabase (vérifiez votre connexion ou restaurez votre projet dans Supabase)."
          : "Erreur de connexion, veuillez réessayer"
      );
      setLoading(false);
    }
  }

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col justify-between px-4 py-5 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <BoutikiLogo size="md" />
        <LanguageSwitcher compact />
      </div>

      <main className="mx-auto my-6 w-full max-w-md">
        <div className="rounded-[28px] border border-white/80 bg-white/70 p-1.5 shadow-[0_24px_60px_-15px_rgba(20,23,42,0.12)] backdrop-blur-xl">
          <div className="rounded-3xl border border-[#E6E4F4] bg-white p-5 sm:p-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#5B3CF5]/20 bg-[#F6F4FF] px-3 py-1 text-[11px] font-extrabold text-[#5B3CF5]">
              Espace Vendeur Privé
            </span>
            <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#121526]">
              {t("loginTitle")}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("loginSubtitle")}
            </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
                  className="h-12 rounded-2xl ps-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">{t("password")}</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#5B3CF5] hover:underline"
                >
                  {t("forgotLink")}
                </Link>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                <Input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-2xl ps-10"
                />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="mt-2 h-12 w-full rounded-2xl text-base"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  {t("loginBtn")}
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {t("noAccount")}{" "}
            <Link
              href="/register"
              className="font-bold text-[#5B3CF5] hover:underline"
            >
              {tCommon("register")}
            </Link>
          </div>
          </div>
        </div>
      </main>

      <div className="flex flex-col items-center gap-1.5 text-center text-xs text-muted-foreground">
        <Link href="/" className="hover:text-[#5B3CF5]">
          ← {tCommon("home")}
        </Link>
      </div>
    </div>
  );
}
