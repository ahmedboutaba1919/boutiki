"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale } from "next-intl";
import {
  LayoutDashboard,
  Plus,
  ExternalLink,
  Copy,
  LogOut,
  Package,
  Crown,
  Clock,
  AlertTriangle,
  Store as StoreIcon,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatPrice,
  getInitials,
  getSubscriptionStatus,
} from "@/lib/utils";
import type { Product, Profile, Store } from "@/types/database";

interface VendorHomePortalProps {
  user: Profile;
  store: Store | null;
  products: Product[];
}

export function VendorHomePortal({
  user,
  store,
  products,
}: VendorHomePortalProps) {
  const locale = useLocale();
  const sub = store ? getSubscriptionStatus(store) : null;

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      await fetch("/api/auth/logout", { method: "POST" });
    }
    toast.success("Déconnecté");
    window.location.assign("/login");
  }

  async function copyLink() {
    if (!store) return;
    const url = `${window.location.origin}/${store.slug}`;
    await navigator.clipboard.writeText(url);
    toast.success("Lien de votre boutique copié !");
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC]">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-white/94 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-16 sm:px-6">
          <BoutikiLogo href="/" size="sm" />

          <div className="flex items-center gap-2">
            <LanguageSwitcher compact />
            <Button size="sm" asChild className="rounded-xl">
              <Link href="/dashboard">
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Mon Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </Link>
            </Button>
            <Button
              size="icon"
              variant="outline"
              onClick={handleLogout}
              aria-label="Déconnexion"
              className="h-9 w-9 rounded-xl text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-5 px-3.5 py-5 sm:px-6 sm:py-8">
        <Card className="overflow-hidden border-border/80 bg-white p-4 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold text-white shadow-sm"
                style={{ backgroundColor: store?.primary_color || "#5B3CF5" }}
              >
                {getInitials(store?.name || user.full_name)}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-muted-foreground">
                  {user.full_name} ({user.email})
                </p>
                <h1 className="truncate text-lg font-extrabold text-[#16192C] sm:text-2xl">
                  {store ? store.name : "Bienvenue sur votre espace Boutiki"}
                </h1>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
              <Button asChild className="rounded-xl text-xs sm:text-sm">
                <Link href="/dashboard">
                  <LayoutDashboard className="h-4 w-4" />
                  {store ? "Dashboard" : "Créer ma boutique"}
                </Link>
              </Button>
              {store && (
                <Button
                  variant="outline"
                  asChild
                  className="rounded-xl text-xs sm:text-sm"
                >
                  <Link href={`/${store.slug}`} target="_blank">
                    <ExternalLink className="h-4 w-4" />
                    Ma boutique
                  </Link>
                </Button>
              )}
            </div>
          </div>

          {store && sub && (
            <div
              className={`mt-4 flex flex-col justify-between gap-2.5 rounded-2xl border p-3.5 sm:flex-row sm:items-center ${
                sub.isExpired
                  ? "border-rose-200 bg-rose-50 text-rose-900"
                  : sub.isPro
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-[#5B3CF5]/20 bg-[#F5F2FF] text-[#16192C]"
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                {sub.isExpired ? (
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                ) : sub.isPro ? (
                  <Crown className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <Clock className="h-4 w-4 shrink-0 text-[#5B3CF5]" />
                )}
                <p className="font-bold">
                  {sub.mode === "trial_active" &&
                    `Essai gratuit : ${sub.daysLeft} jour${sub.daysLeft > 1 ? "s" : ""} restant${sub.daysLeft > 1 ? "s" : ""} sur 15`}
                  {sub.mode === "trial_expired" &&
                    "Essai gratuit de 15 jours terminé — Passez au Pro (25 DT/mois)"}
                  {sub.mode === "pro_active" &&
                    `Abonnement Pro actif (${sub.daysLeft} jours restants)`}
                  {sub.mode === "pro_expired" &&
                    "Abonnement Pro expiré — Renouvelez votre abonnement"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyLink}
                  className="h-8 rounded-xl bg-white text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  /{store.slug}
                </Button>
                {!sub.isPro && (
                  <Button size="sm" asChild className="h-8 rounded-xl text-xs">
                    <Link href="/dashboard/subscription">
                      <Crown className="h-3.5 w-3.5" />
                      Passer au Pro
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          )}
        </Card>

        {!store ? (
          <Card className="p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-[#5B3CF5]">
              <StoreIcon className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-lg font-extrabold text-[#16192C]">
              Créez votre propre boutique maintenant
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs sm:text-sm text-muted-foreground">
              Choisissez votre nom, votre logo et votre numéro WhatsApp pour
              démarrer vos 15 jours d&apos;essai gratuit.
            </p>
            <Button asChild size="lg" className="mt-5 rounded-2xl">
              <Link href="/dashboard">Créer ma boutique →</Link>
            </Button>
          </Card>
        ) : (
          <section className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#16192C] sm:text-xl">
                  Mes produits ({products.length})
                </h2>
                <p className="text-xs text-muted-foreground">
                  Seuls les produits de votre propre compte apparaissent ici.
                </p>
              </div>
              <Button size="sm" asChild className="rounded-xl">
                <Link href="/dashboard/products/new">
                  <Plus className="h-4 w-4" />
                  Ajouter
                </Link>
              </Button>
            </div>

            {products.length === 0 ? (
              <Card className="p-8 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-[#5B3CF5]">
                  <Package className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-base font-extrabold text-[#16192C]">
                  Votre boutique est prête !
                </h3>
                <p className="mx-auto mt-1 max-w-sm text-xs sm:text-sm text-muted-foreground">
                  Ajoutez votre premier produit avec vos propres photos et prix en
                  DT pour commencer à vendre.
                </p>
                <Button asChild className="mt-5 rounded-xl">
                  <Link href="/dashboard/products/new">
                    <Plus className="h-4 w-4" />
                    Ajouter mon premier produit
                  </Link>
                </Button>
              </Card>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
                {products.map((product) => {
                  const img = product.images?.[0]?.url;
                  return (
                    <Link
                      key={product.id}
                      href={`/dashboard/products/${product.id}`}
                      className="group overflow-hidden rounded-2xl border border-border/80 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative aspect-square w-full bg-muted">
                        {img ? (
                          <Image
                            src={img}
                            alt={product.name}
                            fill
                            className="object-cover transition-transform duration-300 group-hover:scale-105"
                            sizes="(max-width: 640px) 50vw, 25vw"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                            <Package className="h-8 w-8 opacity-30" />
                          </div>
                        )}
                      </div>
                      <div className="p-2.5 sm:p-3">
                        <p className="line-clamp-2 text-xs sm:text-sm font-bold text-[#16192C]">
                          {product.name}
                        </p>
                        <p className="mt-1 text-sm font-extrabold text-[#5B3CF5]">
                          {formatPrice(product.price, locale)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
