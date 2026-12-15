"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Mail, CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const t = useTranslations("auth");
  const tCommon = useTranslations("common");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        setSent(true);
        return;
      }
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) {
        toast.error(error.message);
        return;
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col justify-between px-4 py-6 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <BoutikiLogo size="md" />
        <LanguageSwitcher compact />
      </div>

      <main className="mx-auto my-8 w-full max-w-md">
        <div className="rounded-3xl border border-border/80 bg-white p-6 shadow-xl sm:p-8">
          <h1 className="text-2xl font-extrabold text-[#16192C]">
            {t("forgotTitle")}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {t("forgotSubtitle")}
          </p>

          {sent ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 mt-0.5" />
              <div>
                <p className="font-semibold">{t("resetSent")}</p>
                <Link
                  href="/login"
                  className="mt-2 inline-block font-bold text-[#5B3CF5] hover:underline"
                >
                  ← {tCommon("login")}
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">{t("email")}</Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                  <Input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="vendeur@boutique.tn"
                    className="h-12 ps-10"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={loading}
                className="h-12 w-full rounded-2xl"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  t("sendResetBtn")
                )}
              </Button>
            </form>
          )}
        </div>
      </main>

      <div className="text-center text-xs text-muted-foreground">
        <Link href="/login" className="hover:text-[#5B3CF5]">
          ← {tCommon("login")}
        </Link>
      </div>
    </div>
  );
}
