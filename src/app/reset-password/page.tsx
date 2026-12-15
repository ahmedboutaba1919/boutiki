"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Lock, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ResetPasswordPage() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Minimum 6 caractères requis");
      return;
    }
    if (password !== confirm) {
      toast.error("Les mots de passe ne correspondent pas");
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      if (!supabase) {
        router.push("/login");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Mot de passe mis à jour !");
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col items-center justify-center px-4 py-8">
      <div className="mb-6">
        <BoutikiLogo size="md" />
      </div>
      <div className="w-full max-w-md rounded-3xl border bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-2xl font-extrabold text-[#16192C]">
          {t("resetTitle")}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t("resetSubtitle")}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password">{t("password")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 ps-10"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm">{t("confirmPassword")}</Label>
            <div className="relative">
              <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
              <Input
                id="confirm"
                type="password"
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="h-12 ps-10"
              />
            </div>
          </div>

          <Button type="submit" size="lg" disabled={loading} className="h-12 w-full rounded-2xl">
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : t("updatePasswordBtn")}
          </Button>
        </form>
      </div>
    </div>
  );
}
