"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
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
          toast.error(data.error || "Identifiants administrateur incorrects");
          setLoading(false);
          return;
        }
        if (data.user?.role !== "admin") {
          await fetch("/api/auth/logout", { method: "POST" });
          toast.error("Ce compte n'a pas les droits administrateur.");
          setLoading(false);
          return;
        }
        toast.success("Connexion administrateur réussie");
        window.location.assign("/admin");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        toast.error(error.message || "Identifiants incorrects");
        setLoading(false);
        return;
      }

      window.location.assign("/admin");
    } catch {
      toast.error("Erreur de connexion");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#14172D] px-4 py-6 text-white sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <BoutikiLogo variant="light" size="md" />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-bold text-amber-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          Administration
        </span>
      </div>

      <main className="mx-auto my-8 w-full max-w-md">
        <div className="rounded-3xl border border-white/12 bg-[#1B1F3B] p-6 shadow-2xl sm:p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#5B3CF5]/25 text-[#8B75FF]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Espace Administrateur
          </h1>
          <p className="mt-1 text-sm text-white/65">
            Accès strictement réservé à la gestion des boutiques et des
            abonnements de la plateforme.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-white/90">
                Email administrateur
              </Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-white/45" />
                <Input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@boutiki.tn"
                  className="h-12 rounded-2xl border-white/15 bg-white/8 ps-10 text-white placeholder:text-white/40"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-white/90">
                Mot de passe
              </Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-white/45" />
                <Input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 rounded-2xl border-white/15 bg-white/8 ps-10 text-white placeholder:text-white/40"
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
                  Accéder à l&apos;administration
                  <ArrowRight className="h-4 w-4 rtl:rotate-180" />
                </>
              )}
            </Button>
          </form>

          {!createClient() && (
            <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-3 text-xs text-white/75">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-amber-300">Identifiants Admin locaux</p>
                  <p className="text-[11px] text-white/60">
                    admin@boutiki.tn • admin1234
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmail("admin@boutiki.tn");
                    setPassword("admin1234");
                  }}
                  className="rounded-xl bg-white/12 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20 cursor-pointer"
                >
                  Remplir
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <div className="text-center text-xs text-white/55">
        <Link href="/login" className="hover:text-white">
          Vous êtes vendeur ? Connectez-vous ici →
        </Link>
      </div>
    </div>
  );
}
