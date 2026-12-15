"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Home,
  Package,
  ShoppingBag,
  Tag,
  Truck,
  Settings,
  Crown,
  ExternalLink,
  LogOut,
  MoreHorizontal,
  Bell,
  Copy,
  Menu,
  Plus,
  Layers,
  Palette,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn, getInitials, getSubscriptionStatus } from "@/lib/utils";
import type { Profile, Store } from "@/types/database";

interface DashboardShellProps {
  user: Profile;
  store: Store | null;
  pendingOrdersCount: number;
  children: React.ReactNode;
}

export function DashboardShell({
  user,
  store,
  pendingOrdersCount,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const [moreOpen, setMoreOpen] = useState(false);

  const sub = store ? getSubscriptionStatus(store) : null;

  const navItems = [
    { href: "/dashboard", label: t("navOverview"), icon: Home, exact: true },
    { href: "/dashboard/products", label: t("navProducts"), icon: Package },
    { href: "/dashboard/categories", label: "Catégories", icon: Layers },
    {
      href: "/dashboard/orders",
      label: t("navOrders"),
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
    },
    { href: "/dashboard/promos", label: t("navPromos"), icon: Tag },
    { href: "/dashboard/delivery", label: t("navDelivery"), icon: Truck },
    { href: "/dashboard/settings", label: "Personnaliser Boutique", icon: Palette },
    { href: "/dashboard/subscription", label: t("navSubscription"), icon: Crown },
  ];

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      await fetch("/api/auth/logout", { method: "POST" });
    }
    toast.success(tCommon("logout"));
    window.location.assign("/login");
  }

  async function handleCopyStoreLink() {
    if (!store) return;
    const url = `${window.location.origin}/${store.slug}`;
    await navigator.clipboard.writeText(url);
    toast.success(tCommon("linkCopied"));
  }

  if (pathname === "/dashboard/onboarding" || pathname.endsWith("/print")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#F5F6FA]">
      <div className="flex min-h-screen w-full">
        {/* DESKTOP LUXURY OBSIDIAN SIDEBAR */}
        <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-e border-white/8 bg-gradient-to-b from-[#0E1120] via-[#13172E] to-[#0D101E] text-white lg:flex">
          <div className="flex flex-col overflow-y-auto p-5">
            <div className="flex items-center justify-between">
              <BoutikiLogo href="/" variant="light" size="md" />
              {sub?.isPro && (
                <span className="rounded-full bg-amber-400/15 px-2 py-0.5 text-[10px] font-extrabold text-amber-300 ring-1 ring-amber-400/30">
                  PRO
                </span>
              )}
            </div>

            {store ? (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  {store.logo_url ? (
                    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/20 bg-white">
                      <Image
                        src={store.logo_url}
                        alt={store.name}
                        fill
                        className="object-cover"
                        sizes="40px"
                      />
                    </div>
                  ) : (
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white shadow-sm"
                      style={{ backgroundColor: store.primary_color }}
                    >
                      {getInitials(store.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-white">
                      {store.name}
                    </p>
                    <p className="truncate text-[11px] text-white/55">
                      /{store.slug}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex gap-1.5">
                  <Link
                    href={`/${store.slug}`}
                    target="_blank"
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-1.5 text-xs font-semibold text-white/90 transition-colors hover:bg-white/18"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>{tCommon("viewStore")}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={handleCopyStoreLink}
                    aria-label={tCommon("copyLink")}
                    className="flex items-center justify-center rounded-xl bg-white/10 px-2.5 py-1.5 text-white/90 transition-colors hover:bg-white/18 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 rounded-2xl border border-white/10 bg-white/[0.05] p-4">
                <p className="text-xs font-bold text-white/90">
                  {user.full_name}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/60">
                  {t("onboardingSubtitle")}
                </p>
              </div>
            )}

            <nav className="mt-6 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href, item.exact);
                const disabled = !store && item.href !== "/dashboard";
                if (disabled) {
                  return (
                    <span
                      key={item.href}
                      className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/25 cursor-not-allowed"
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </span>
                  );
                }
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all",
                      active
                        ? "boutiki-pro-gradient text-white font-bold shadow-md"
                        : "text-white/70 hover:bg-white/[0.06] hover:text-white"
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </span>
                    {item.badge !== undefined && (
                      <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-500 px-1.5 text-[11px] font-extrabold text-white">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="border-t border-white/8 p-4">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white/[0.04] p-2.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full bg-[#5B3CF5]/30 text-xs font-extrabold text-[#C4B5FD] ring-1 ring-[#5B3CF5]/40">
                  {getInitials(user.full_name || "BV")}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {user.full_name}
                  </p>
                  <p className="truncate text-[10px] text-white/50">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title={tCommon("logout")}
                aria-label={tCommon("logout")}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-rose-500/20 hover:text-rose-300 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>
        </aside>

        {/* MAIN COLUMN */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Sleek App-Native Sticky Header on Smartphone & Desktop */}
          <header className="no-print sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
            <div className="mx-auto flex h-13 max-w-6xl items-center justify-between gap-2 px-3 sm:h-15 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setMoreOpen(true)}
                  aria-label="Menu"
                  className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 shadow-2xs transition-transform active:scale-95 lg:hidden cursor-pointer"
                >
                  <Menu className="h-4 w-4" />
                </button>

                {store ? (
                  <div className="flex min-w-0 items-center gap-2 lg:hidden">
                    <div
                      className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold text-white shadow-2xs"
                      style={{ backgroundColor: store.primary_color }}
                    >
                      {getInitials(store.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-extrabold text-[#121526]">
                          {store.name}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-1.5 py-0.2 text-[9px] font-extrabold",
                            sub?.isPro
                              ? "bg-amber-100 text-amber-800"
                              : "bg-[#F2EEFF] text-[#5B3CF5]"
                          )}
                        >
                          {sub?.isPro ? "PRO" : `${sub?.daysLeft ?? 15}j`}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="lg:hidden">
                    <BoutikiLogo href="/" size="sm" />
                  </div>
                )}

                <div className="hidden lg:block">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-extrabold text-[#121526]">
                      {store?.name || user.full_name}
                    </p>
                    {store && (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          store.is_active
                            ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            store.is_active ? "bg-emerald-500" : "bg-slate-400"
                          )}
                        />
                        {store.is_active ? t("storeActive") : t("storeInactive")}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                {store && (
                  <Link
                    href={`/${store.slug}`}
                    target="_blank"
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200/90 bg-slate-50/80 px-2.5 text-[11px] font-bold text-slate-700 transition-colors hover:bg-slate-100 active:scale-95"
                  >
                    <span className="hidden xs:inline sm:inline">
                      {tCommon("viewStore")}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-[#5B3CF5]" />
                  </Link>
                )}

                <LanguageSwitcher compact />

                {store && (
                  <Link
                    href="/dashboard/orders"
                    aria-label={t("navOrders")}
                    className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200/90 bg-white text-slate-700 transition-colors hover:bg-slate-50 sm:h-9 sm:w-9"
                  >
                    <Bell className="h-4 w-4" />
                    {pendingOrdersCount > 0 && (
                      <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                        {pendingOrdersCount}
                      </span>
                    )}
                  </Link>
                )}
              </div>
            </div>
          </header>

          <main className="flex-1 px-3 py-3.5 pb-24 sm:px-6 sm:py-5 lg:px-8 lg:py-7 lg:pb-10">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>

      {/* SMARTPHONE FLOATING BOTTOM NAVIGATION DOCK (5 thumb-friendly actions including quick + Product!) */}
      {store && (
        <nav className="chic-dark-dock no-print fixed inset-x-3 bottom-2 z-30 rounded-2xl p-1 text-white lg:hidden">
          <div className="grid grid-cols-5 items-center gap-1">
            <Link
              href="/dashboard"
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-bold transition-colors",
                isActive("/dashboard", true)
                  ? "bg-white/15 text-white font-extrabold"
                  : "text-white/70 hover:text-white"
              )}
            >
              <Home className="h-4 w-4" />
              <span className="truncate max-w-full px-0.5">
                {t("navOverviewShort")}
              </span>
            </Link>

            <Link
              href="/dashboard/products"
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-bold transition-colors",
                isActive("/dashboard/products") &&
                  pathname !== "/dashboard/products/new"
                  ? "bg-white/15 text-white font-extrabold"
                  : "text-white/70 hover:text-white"
              )}
            >
              <Package className="h-4 w-4" />
              <span className="truncate max-w-full px-0.5">
                {t("navProducts")}
              </span>
            </Link>

            {/* Center Jewel Action: Quick Add Product */}
            <Link
              href="/dashboard/products/new"
              aria-label={t("addProduct")}
              className="boutiki-pro-gradient mx-auto flex h-9.5 w-11 items-center justify-center rounded-xl text-white shadow-md transition-transform active:scale-90"
            >
              <Plus className="h-5 w-5 stroke-[2.5]" />
            </Link>

            <Link
              href="/dashboard/orders"
              className={cn(
                "relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-bold transition-colors",
                isActive("/dashboard/orders")
                  ? "bg-white/15 text-white font-extrabold"
                  : "text-white/70 hover:text-white"
              )}
            >
              <span className="relative">
                <ShoppingBag className="h-4 w-4" />
                {pendingOrdersCount > 0 && (
                  <span className="absolute -end-2 -top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8.5px] font-extrabold text-white">
                    {pendingOrdersCount}
                  </span>
                )}
              </span>
              <span className="truncate max-w-full px-0.5">
                {t("navOrders")}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-bold text-white/70 hover:text-white cursor-pointer"
            >
              <MoreHorizontal className="h-4 w-4" />
              <span className="truncate max-w-full px-0.5">{t("navMore")}</span>
            </button>
          </div>
        </nav>
      )}

      {/* Mobile "Plus" Luxury Bento Drawer */}
      <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2">
              <span>{store?.name || user.full_name}</span>
              {sub?.isPro && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800">
                  PRO
                </span>
              )}
            </SheetTitle>
          </SheetHeader>

          {store && (
            <div className="space-y-3 p-4">
              {/* Quick Store Link Bar */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2.5 ps-3.5">
                <p className="truncate text-xs font-bold text-slate-700">
                  /{store.slug}
                </p>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyStoreLink}
                    className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 shadow-2xs active:scale-95 cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5 text-[#5B3CF5]" />
                    <span>{tCommon("copyLink")}</span>
                  </button>
                  <Link
                    href={`/${store.slug}`}
                    target="_blank"
                    onClick={() => setMoreOpen(false)}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#5B3CF5] text-white shadow-2xs"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Bento Navigation Grid */}
              <div className="grid grid-cols-2 gap-2">
                {[
                  {
                    href: "/dashboard/categories",
                    label: "Mes Catégories",
                    icon: Layers,
                  },
                  {
                    href: "/dashboard/settings",
                    label: "Personnaliser Boutique",
                    icon: Palette,
                  },
                  { href: "/dashboard/promos", label: t("navPromos"), icon: Tag },
                  {
                    href: "/dashboard/delivery",
                    label: t("navDelivery"),
                    icon: Truck,
                  },
                  {
                    href: "/dashboard/subscription",
                    label: t("navSubscription"),
                    icon: Crown,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMoreOpen(false)}
                      className="flex items-center gap-2.5 rounded-2xl border border-slate-200/90 bg-white p-3 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:border-[#5B3CF5]/40 hover:bg-[#F7F5FF]"
                    >
                      <span className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl bg-[#F2EEFF] text-[#5B3CF5]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="border-t border-slate-100 px-4 py-3 pb-safe">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-rose-50 py-2.5 text-xs font-extrabold text-rose-700 transition-colors hover:bg-rose-100 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {tCommon("logout")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
