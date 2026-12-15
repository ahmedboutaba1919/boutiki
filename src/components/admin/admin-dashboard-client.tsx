"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Store,
  ShoppingBag,
  Crown,
  Users,
  Search,
  Check,
  X,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Edit3,
  Loader2,
  BellRing,
  UserCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteConfig } from "@/config/site";
import {
  cn,
  formatPrice,
  formatShortDate,
  getInitials,
  getSubscriptionStatus,
} from "@/lib/utils";
import type {
  AdminAccountSummary,
  AdminStoreSummary,
  PlanType,
  Profile,
  UpgradeRequest,
} from "@/types/database";

interface AdminDashboardClientProps {
  adminProfile: Profile;
  initialAccounts: AdminAccountSummary[];
  initialStores: AdminStoreSummary[];
  initialRequests: UpgradeRequest[];
  totalOrders: number;
}

export function AdminDashboardClient({
  adminProfile,
  initialAccounts,
  initialStores,
  initialRequests,
  totalOrders,
}: AdminDashboardClientProps) {
  const locale = useLocale();
  const t = useTranslations("admin");
  const tCommon = useTranslations("common");
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"accounts" | "stores" | "upgrades">(
    "accounts"
  );
  const [stores, setStores] = useState<AdminStoreSummary[]>(initialStores);
  const [requests, setRequests] = useState<UpgradeRequest[]>(initialRequests);
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState<"all" | "free" | "pro">("all");
  const [accountFilter, setAccountFilter] = useState<
    "all" | "with_store" | "without_store"
  >("all");

  const [editingStore, setEditingStore] = useState<AdminStoreSummary | null>(
    null
  );
  const [editPlan, setEditPlan] = useState<PlanType>("pro");
  const [editExpires, setEditExpires] = useState("");
  const [savingPlan, setSavingPlan] = useState(false);

  // Synchronise les comptes avec l'état local des boutiques modifiées
  const accounts = useMemo(() => {
    const storeByOwner = new Map(stores.map((s) => [s.owner_id, s]));
    return initialAccounts.map((acc) => {
      const updatedStore = storeByOwner.get(acc.id) || acc.store || null;
      return {
        ...acc,
        has_store: Boolean(updatedStore),
        store: updatedStore,
      };
    });
  }, [initialAccounts, stores]);

  const accountsWithStoreCount = useMemo(
    () => accounts.filter((a) => a.has_store).length,
    [accounts]
  );

  const proCount = useMemo(
    () => stores.filter((s) => s.plan === "pro").length,
    [stores]
  );
  const estimatedRevenue = proCount * siteConfig.plans.pro.price;
  const pendingRequests = useMemo(
    () => requests.filter((r) => r.status === "pending"),
    [requests]
  );

  const filteredAccounts = useMemo(() => {
    return accounts.filter((acc) => {
      if (accountFilter === "with_store" && !acc.has_store) return false;
      if (accountFilter === "without_store" && acc.has_store) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          acc.full_name.toLowerCase().includes(q) ||
          acc.email.toLowerCase().includes(q) ||
          (acc.store?.name && acc.store.name.toLowerCase().includes(q)) ||
          (acc.store?.slug && acc.store.slug.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [accounts, accountFilter, search]);

  const filteredStores = useMemo(() => {
    return stores.filter((s) => {
      if (planFilter !== "all" && s.plan !== planFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        return (
          s.name.toLowerCase().includes(q) ||
          s.slug.toLowerCase().includes(q) ||
          s.owner_email.toLowerCase().includes(q) ||
          s.owner_name.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [stores, planFilter, search]);

  async function toggleStoreActive(store: AdminStoreSummary) {
    const next = !store.is_active;
    setStores((prev) =>
      prev.map((s) => (s.id === store.id ? { ...s, is_active: next } : s))
    );
    const res = await fetch(`/api/admin/stores/${store.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
    if (!res.ok) {
      toast.error("Erreur mise à jour statut");
      router.refresh();
    } else {
      toast.success(next ? "Boutique activée" : "Boutique désactivée");
    }
  }

  function openPlanModal(store: AdminStoreSummary) {
    setEditingStore(store);
    setEditPlan(store.plan);
    const defaultExp = new Date();
    defaultExp.setDate(defaultExp.getDate() + 30);
    setEditExpires(
      store.plan_expires_at
        ? store.plan_expires_at.slice(0, 10)
        : defaultExp.toISOString().slice(0, 10)
    );
  }

  async function savePlanChange(e: React.FormEvent) {
    e.preventDefault();
    if (!editingStore) return;
    setSavingPlan(true);
    try {
      const expiresIso =
        editPlan === "pro" && editExpires
          ? new Date(editExpires).toISOString()
          : null;

      const res = await fetch(`/api/admin/stores/${editingStore.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          plan: editPlan,
          plan_expires_at: expiresIso,
        }),
      });
      if (!res.ok) {
        toast.error("Erreur lors du changement de plan");
        return;
      }

      setStores((prev) =>
        prev.map((s) =>
          s.id === editingStore.id
            ? { ...s, plan: editPlan, plan_expires_at: expiresIso }
            : s
        )
      );
      toast.success(`Plan mis à jour pour ${editingStore.name}`);
      setEditingStore(null);
      router.refresh();
    } finally {
      setSavingPlan(false);
    }
  }

  async function reviewUpgrade(reqId: string, action: "approve" | "reject") {
    const res = await fetch(`/api/admin/upgrade-requests/${reqId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, months: 1 }),
    });
    if (!res.ok) {
      toast.error("Erreur lors du traitement de la demande");
      return;
    }

    const req = requests.find((r) => r.id === reqId);
    setRequests((prev) =>
      prev.map((r) =>
        r.id === reqId
          ? { ...r, status: action === "approve" ? "approved" : "rejected" }
          : r
      )
    );

    if (action === "approve" && req) {
      const exp = new Date();
      exp.setDate(exp.getDate() + 30);
      setStores((prev) =>
        prev.map((s) =>
          s.id === req.store_id
            ? { ...s, plan: "pro", plan_expires_at: exp.toISOString() }
            : s
        )
      );
      toast.success("Vendeur passé en Pro (30 jours) !");
    } else {
      toast.info("Demande refusée");
    }
    router.refresh();
  }

  async function handleLogout() {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    } else {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scope: "admin" }),
      });
    }
    toast.success("Session administrateur fermée");
    window.location.assign("/admin/login");
  }

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden bg-[#F6F6FB]">
      <div className="flex min-h-screen w-full">
        {/* Desktop Dark Navy Admin Sidebar (100 % Propriétaire Plateforme) */}
        <aside className="hidden w-64 shrink-0 flex-col justify-between bg-gradient-to-b from-[#13162B] via-[#181C38] to-[#111327] p-5 text-white lg:flex sticky top-0 h-screen border-e border-white/5">
          <div>
            <BoutikiLogo href="/admin" variant="light" size="md" />

            {/* Carte Identité Propriétaire Admin */}
            <div className="mt-6 rounded-2xl border border-white/12 bg-white/8 p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6B4EFF] to-[#4A2BE0] text-xs font-extrabold text-white shadow-md">
                  AD
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-white">
                    {adminProfile.full_name}
                  </p>
                  <p className="truncate text-[11px] text-amber-300 font-semibold">
                    {adminProfile.email}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-[11px] leading-relaxed text-white/70">
                Vous êtes l&apos;administrateur de la plateforme. Les comptes vendeurs
                et leurs boutiques sont 100 % séparés.
              </p>
            </div>

            <div className="mt-6 space-y-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("accounts")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors cursor-pointer",
                  activeTab === "accounts"
                    ? "bg-[#5B3CF5] text-white shadow-md shadow-[#5B3CF5]/30"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Users className="h-4 w-4" />
                  Comptes Vendeurs
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  {accounts.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("stores")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors cursor-pointer",
                  activeTab === "stores"
                    ? "bg-[#5B3CF5] text-white shadow-md shadow-[#5B3CF5]/30"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Store className="h-4 w-4" />
                  Boutiques séparées
                </span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold">
                  {stores.length}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("upgrades")}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors cursor-pointer",
                  activeTab === "upgrades"
                    ? "bg-[#5B3CF5] text-white shadow-md shadow-[#5B3CF5]/30"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                )}
              >
                <span className="flex items-center gap-3">
                  <Crown className="h-4 w-4" />
                  {t("tabUpgrades")}
                </span>
                {pendingRequests.length > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {pendingRequests.length}
                  </span>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-4">
            <Link
              href="/"
              target="_blank"
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold text-white/70 hover:bg-white/8 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Voir la page d&apos;accueil
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/8 hover:text-white cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              {tCommon("logout")}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-[#E6E4F4] bg-white/90 backdrop-blur-xl">
            <div className="flex h-14 items-center justify-between px-3.5 sm:h-16 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2.5">
                <div className="lg:hidden">
                  <BoutikiLogo href="/admin" size="sm" />
                </div>
                <div className="hidden lg:block">
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg font-extrabold text-[#16192C]">
                      Administration Plateforme Boutiki
                    </h1>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#5B3CF5]/10 px-2.5 py-0.5 text-[11px] font-extrabold text-[#5B3CF5]">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Super-Admin
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Supervision des comptes inscrits, des boutiques séparées et des abonnements Pro (25 DT/mois).
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <LanguageSwitcher compact />
                <span className="inline-flex items-center gap-1 rounded-full bg-[#16192C] px-2.5 py-1 text-[11px] font-extrabold text-amber-300 lg:hidden">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </span>
              </div>
            </div>
          </header>

          <main className="flex-1 px-3.5 py-4 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10">
            <div className="mx-auto max-w-6xl space-y-4 sm:space-y-6">
              {/* Bannière Chic Propriétaire Plateforme */}
              <div className="overflow-hidden rounded-2xl border border-[#2C245C] bg-gradient-to-r from-[#14172E] via-[#211A4C] to-[#3B2691] p-4 text-white shadow-[0_14px_32px_-12px_rgba(33,26,76,0.45)] sm:p-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/12 text-amber-300 ring-1 ring-white/20">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-extrabold sm:text-base">
                          Espace Propriétaire Boutiki — {adminProfile.email}
                        </h2>
                        <span className="rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200 ring-1 ring-emerald-400/30">
                          Session Admin Séparée
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-white/75">
                        Vous voyez ici tous les comptes qui utilisent la plateforme ({accounts.length}) et chaque boutique créée séparément ({stores.length}).
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/register"
                      target="_blank"
                      className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20"
                    >
                      <span>Tester création compte</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* 4 COMPACT SIDE-BY-SIDE GLOBAL KPIs IN ONE ROW ON MOBILE! */}
              <div className="grid grid-cols-4 gap-2 sm:gap-4">
                <Card className="flex flex-col items-center p-2.5 text-center sm:items-start sm:p-5 sm:text-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EDE9FE] text-[#5B3CF5] sm:h-10 sm:w-10">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <p className="mt-1.5 text-base font-extrabold text-[#16192C] sm:mt-3 sm:text-2xl">
                    {accounts.length}
                  </p>
                  <p className="truncate max-w-full text-[10px] font-medium text-muted-foreground sm:text-xs">
                    <span className="sm:hidden">Comptes</span>
                    <span className="hidden sm:inline">
                      Comptes inscrits ({accountsWithStoreCount} avec boutique)
                    </span>
                  </p>
                </Card>

                <Card className="flex flex-col items-center p-2.5 text-center sm:items-start sm:p-5 sm:text-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 sm:h-10 sm:w-10">
                    <Store className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <p className="mt-1.5 text-base font-extrabold text-[#16192C] sm:mt-3 sm:text-2xl">
                    {stores.length}
                  </p>
                  <p className="truncate max-w-full text-[10px] font-medium text-muted-foreground sm:text-xs">
                    {t("kpiStores")}
                  </p>
                </Card>

                <Card className="flex flex-col items-center p-2.5 text-center sm:items-start sm:p-5 sm:text-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 sm:h-10 sm:w-10">
                    <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <p className="mt-1.5 text-base font-extrabold text-[#16192C] sm:mt-3 sm:text-2xl">
                    {totalOrders}
                  </p>
                  <p className="truncate max-w-full text-[10px] font-medium text-muted-foreground sm:text-xs">
                    <span className="sm:hidden">Cmds</span>
                    <span className="hidden sm:inline">{t("kpiOrders")}</span>
                  </p>
                </Card>

                <Card className="flex flex-col items-center p-2.5 text-center sm:items-start sm:p-5 sm:text-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-600 sm:h-10 sm:w-10">
                    <Crown className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <p className="mt-1.5 truncate max-w-full text-sm font-extrabold text-[#16192C] sm:mt-3 sm:text-2xl">
                    <span className="sm:hidden">{proCount} Pro</span>
                    <span className="hidden sm:inline">
                      {proCount} Pro ({formatPrice(estimatedRevenue, locale)})
                    </span>
                  </p>
                  <p className="truncate max-w-full text-[10px] font-medium text-muted-foreground sm:text-xs">
                    <span className="sm:hidden">{estimatedRevenue} DT</span>
                    <span className="hidden sm:inline">{t("kpiRevenue")}</span>
                  </p>
                </Card>
              </div>

              <Tabs
                value={activeTab}
                onValueChange={(v) =>
                  setActiveTab(v as "accounts" | "stores" | "upgrades")
                }
              >
                <TabsList className="w-full sm:w-auto">
                  <TabsTrigger
                    value="accounts"
                    className="flex-1 sm:flex-none text-xs sm:text-sm"
                  >
                    Comptes ({accounts.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="stores"
                    className="flex-1 sm:flex-none text-xs sm:text-sm"
                  >
                    Boutiques ({stores.length})
                  </TabsTrigger>
                  <TabsTrigger
                    value="upgrades"
                    className="flex-1 sm:flex-none gap-1.5 text-xs sm:text-sm"
                  >
                    {t("tabUpgrades")}
                    {pendingRequests.length > 0 && (
                      <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {pendingRequests.length}
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>

                {/* ==================== TAB 1: COMPTES QUI UTILISENT LA PLATEFORME ==================== */}
                <TabsContent value="accounts" className="space-y-3.5">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-foreground" />
                      <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Rechercher un compte (nom, email, boutique)..."
                        className="h-10 rounded-xl bg-white ps-9 text-xs sm:h-11 sm:rounded-2xl sm:text-sm"
                      />
                    </div>
                    <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto pb-1">
                      {[
                        {
                          key: "all",
                          label: `Tous (${accounts.length})`,
                        },
                        {
                          key: "with_store",
                          label: `Avec boutique (${accountsWithStoreCount})`,
                        },
                        {
                          key: "without_store",
                          label: `Sans boutique (${accounts.length - accountsWithStoreCount})`,
                        },
                      ].map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() =>
                            setAccountFilter(
                              f.key as "all" | "with_store" | "without_store"
                            )
                          }
                          className={cn(
                            "shrink-0 rounded-xl px-3 py-2 text-[11px] font-bold transition-all cursor-pointer sm:text-xs",
                            accountFilter === f.key
                              ? "bg-[#5B3CF5] text-white shadow-xs"
                              : "border bg-white text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {filteredAccounts.length === 0 ? (
                    <Card className="p-8 text-center">
                      <Users className="mx-auto h-10 w-10 text-muted-foreground/40" />
                      <p className="mt-3 text-sm font-bold text-[#16192C]">
                        Aucun compte trouvé
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Chaque client qui crée son compte sur /register apparaît
                        automatiquement ici avec sa boutique séparée.
                      </p>
                    </Card>
                  ) : (
                    <>
                      {/* Mobile 2-Column Side-by-Side Account Cards */}
                      <div className="grid grid-cols-2 gap-2.5 lg:hidden">
                        {filteredAccounts.map((acc) => {
                          const store = acc.store;
                          const sub = store
                            ? getSubscriptionStatus(store)
                            : null;
                          return (
                            <Card
                              key={acc.id}
                              className="flex flex-col justify-between rounded-2xl border-[#E6E4F4] bg-white p-3 shadow-2xs"
                            >
                              <div>
                                <div className="flex items-center justify-between gap-1.5">
                                  <div
                                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-extrabold text-white"
                                    style={{
                                      backgroundColor:
                                        store?.primary_color || "#5B3CF5",
                                    }}
                                  >
                                    {getInitials(acc.full_name)}
                                  </div>
                                  <span
                                    className={cn(
                                      "rounded-full px-2 py-0.5 text-[9px] font-extrabold",
                                      store
                                        ? "bg-emerald-50 text-emerald-700"
                                        : "bg-amber-50 text-amber-700"
                                    )}
                                  >
                                    {store ? "Avec boutique" : "Compte seul"}
                                  </span>
                                </div>

                                <p className="mt-2 truncate text-xs font-extrabold text-[#16192C]">
                                  {acc.full_name}
                                </p>
                                <p className="truncate text-[10px] text-muted-foreground">
                                  {acc.email}
                                </p>

                                {store ? (
                                  <div className="mt-2 rounded-xl border border-[#E6E4F4] bg-[#F9F8FF] p-2">
                                    <Link
                                      href={`/${store.slug}`}
                                      target="_blank"
                                      className="inline-flex max-w-full items-center gap-1 text-[11px] font-extrabold text-[#5B3CF5] hover:underline"
                                    >
                                      <Store className="h-3 w-3 shrink-0" />
                                      <span className="truncate">
                                        {store.name}
                                      </span>
                                      <ExternalLink className="h-2.5 w-2.5 shrink-0" />
                                    </Link>
                                    <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px] text-muted-foreground">
                                      <span>
                                        {store.products_count} prod •{" "}
                                        {store.orders_count} cmds
                                      </span>
                                      {sub && (
                                        <span className="font-bold text-[#16192C]">
                                          {sub.isPro
                                            ? "Pro"
                                            : `Essai ${sub.daysLeft}j`}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                ) : (
                                  <div className="mt-2 rounded-xl border border-dashed border-amber-200 bg-amber-50/50 p-2 text-[10px] text-amber-800">
                                    Compte inscrit — pas encore de boutique créée
                                  </div>
                                )}
                              </div>

                              {store && (
                                <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                                  <Link
                                    href={`/${store.slug}`}
                                    target="_blank"
                                    className="flex h-7 items-center justify-center gap-1 rounded-lg border bg-white text-[10px] font-bold text-[#16192C]"
                                  >
                                    <span>Boutique</span>
                                    <ExternalLink className="h-2.5 w-2.5" />
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => openPlanModal(store)}
                                    className="flex h-7 items-center justify-center gap-1 rounded-lg bg-[#5B3CF5]/10 text-[10px] font-extrabold text-[#5B3CF5] cursor-pointer"
                                  >
                                    <Edit3 className="h-2.5 w-2.5" />
                                    <span>Plan</span>
                                  </button>
                                </div>
                              )}
                            </Card>
                          );
                        })}
                      </div>

                      {/* Desktop Accounts Table */}
                      <Card className="hidden overflow-hidden lg:block">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="border-b bg-muted/40 text-xs font-semibold text-muted-foreground">
                              <tr>
                                <th className="px-5 py-3.5 text-start">
                                  Compte Utilisateur
                                </th>
                                <th className="px-4 py-3.5 text-start">
                                  Boutique Séparée Associée
                                </th>
                                <th className="px-4 py-3.5 text-start">
                                  Abonnement (Essai 15j / Pro)
                                </th>
                                <th className="px-4 py-3.5 text-start">
                                  Produits & Commandes
                                </th>
                                <th className="px-4 py-3.5 text-start">
                                  Inscription
                                </th>
                                <th className="px-5 py-3.5 text-end">
                                  Actions
                                </th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {filteredAccounts.map((acc) => {
                                const store = acc.store;
                                const sub = store
                                  ? getSubscriptionStatus(store)
                                  : null;
                                return (
                                  <tr
                                    key={acc.id}
                                    className="hover:bg-muted/30 transition-colors"
                                  >
                                    <td className="px-5 py-3.5">
                                      <div className="flex items-center gap-3">
                                        <div
                                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white"
                                          style={{
                                            backgroundColor:
                                              store?.primary_color || "#5B3CF5",
                                          }}
                                        >
                                          {getInitials(acc.full_name)}
                                        </div>
                                        <div>
                                          <p className="font-extrabold text-[#16192C]">
                                            {acc.full_name}
                                          </p>
                                          <p className="text-xs text-muted-foreground">
                                            {acc.email}
                                          </p>
                                        </div>
                                      </div>
                                    </td>
                                    <td className="px-4 py-3.5">
                                      {store ? (
                                        <div>
                                          <Link
                                            href={`/${store.slug}`}
                                            target="_blank"
                                            className="inline-flex items-center gap-1.5 font-extrabold text-[#5B3CF5] hover:underline"
                                          >
                                            <Store className="h-3.5 w-3.5" />
                                            {store.name}
                                            <ExternalLink className="h-3 w-3" />
                                          </Link>
                                          <p className="text-xs text-muted-foreground">
                                            Lien séparé : /{store.slug}
                                          </p>
                                        </div>
                                      ) : (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                                          <UserCheck className="h-3.5 w-3.5" />
                                          Compte créé (boutique non créée)
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3.5">
                                      {store && sub ? (
                                        <div>
                                          <Badge
                                            variant={
                                              sub.isPro
                                                ? "solid"
                                                : sub.isExpired
                                                  ? "destructive"
                                                  : "secondary"
                                            }
                                          >
                                            {sub.isPro
                                              ? `Pro (${sub.daysLeft}j)`
                                              : sub.isExpired
                                                ? "Essai expiré"
                                                : `Essai gratuit (${sub.daysLeft}j / 15j)`}
                                          </Badge>
                                          {sub.endDateIso && (
                                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                                              Échéance :{" "}
                                              {formatShortDate(sub.endDateIso)}
                                            </p>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="text-xs text-muted-foreground">
                                          En attente de création boutique
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3.5">
                                      {store ? (
                                        <span className="text-xs font-bold text-[#16192C]">
                                          {store.products_count} produits •{" "}
                                          {store.orders_count} commandes
                                        </span>
                                      ) : (
                                        <span className="text-xs text-muted-foreground">
                                          —
                                        </span>
                                      )}
                                    </td>
                                    <td className="px-4 py-3.5 text-xs text-muted-foreground">
                                      {formatShortDate(acc.created_at, locale)}
                                    </td>
                                    <td className="px-5 py-3.5 text-end">
                                      {store ? (
                                        <div className="inline-flex items-center gap-2">
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            asChild
                                            className="h-8 rounded-xl text-xs"
                                          >
                                            <Link
                                              href={`/${store.slug}`}
                                              target="_blank"
                                            >
                                              Voir boutique
                                              <ExternalLink className="h-3 w-3" />
                                            </Link>
                                          </Button>
                                          <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => openPlanModal(store)}
                                            className="h-8 rounded-xl text-xs"
                                          >
                                            Gérer plan
                                          </Button>
                                        </div>
                                      ) : (
                                        <span className="text-xs text-muted-foreground">
                                          Compte actif
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </Card>
                    </>
                  )}
                </TabsContent>

                {/* ==================== TAB 2: BOUTIQUES SÉPARÉES ==================== */}
                <TabsContent value="stores" className="space-y-3.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-muted-foreground" />
                      <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Boutique, lien, email du compte..."
                        className="h-10 rounded-xl bg-white ps-9 text-xs sm:h-11 sm:rounded-2xl sm:text-sm"
                      />
                    </div>
                    <Select
                      value={planFilter}
                      onChange={(e) =>
                        setPlanFilter(e.target.value as "all" | "free" | "pro")
                      }
                      className="h-10 w-28 rounded-xl bg-white text-xs sm:h-11 sm:w-44 sm:rounded-2xl sm:text-sm"
                    >
                      <option value="all">Tous</option>
                      <option value="pro">Pro</option>
                      <option value="free">Gratuit (Essai)</option>
                    </Select>
                  </div>

                  {filteredStores.length === 0 && (
                    <Card className="p-8 text-center">
                      <Store className="mx-auto h-10 w-10 text-muted-foreground/40" />
                      <p className="mt-3 text-sm font-bold text-[#16192C]">
                        Aucune boutique pour le moment
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Les boutiques apparaîtront ici automatiquement dès que
                        les vendeurs créeront leur compte et leur boutique.
                      </p>
                    </Card>
                  )}

                  {/* COMPACT 2-COLUMN SIDE-BY-SIDE VENDOR CARDS ON MOBILE! */}
                  <div className="grid grid-cols-2 gap-2.5 lg:hidden">
                    {filteredStores.map((store) => {
                      const sub = getSubscriptionStatus(store);
                      return (
                        <Card
                          key={store.id}
                          className="flex flex-col justify-between rounded-2xl border-[#E6E4F4] bg-white p-3 shadow-2xs"
                        >
                          <div>
                            <div className="flex items-start justify-between gap-1.5">
                              <div
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold text-white"
                                style={{ backgroundColor: store.primary_color }}
                              >
                                {getInitials(store.name)}
                              </div>
                              <Switch
                                checked={store.is_active}
                                onCheckedChange={() => toggleStoreActive(store)}
                                className="scale-85"
                              />
                            </div>

                            <Link
                              href={`/${store.slug}`}
                              target="_blank"
                              className="mt-2 inline-flex max-w-full items-center gap-1 text-xs font-extrabold text-[#16192C] hover:text-[#5B3CF5]"
                            >
                              <span className="truncate">{store.name}</span>
                              <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                            </Link>
                            <p className="truncate text-[10px] font-semibold text-[#5B3CF5]">
                              /{store.slug}
                            </p>
                            <p className="truncate text-[10px] text-muted-foreground">
                              {store.owner_name} ({store.owner_email})
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-1">
                              <Badge
                                variant={
                                  sub.isPro
                                    ? "solid"
                                    : sub.isExpired
                                      ? "destructive"
                                      : "secondary"
                                }
                                className="px-1.5 py-0 text-[10px]"
                              >
                                {sub.isPro
                                  ? `Pro (${sub.daysLeft}j)`
                                  : sub.isExpired
                                    ? "Expiré"
                                    : `Essai ${sub.daysLeft}j`}
                              </Badge>
                              <span className="text-[10px] font-semibold text-muted-foreground">
                                {store.products_count}p • {store.orders_count}c
                              </span>
                            </div>
                          </div>

                          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                            <Link
                              href={`/${store.slug}`}
                              target="_blank"
                              className="flex h-8 items-center justify-center gap-1 rounded-xl border bg-white text-[10px] font-bold text-[#16192C]"
                            >
                              <span>Ouvrir</span>
                              <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openPlanModal(store)}
                              className="h-8 rounded-xl px-2 text-[10px]"
                            >
                              <Edit3 className="h-2.5 w-2.5" />
                              Plan
                            </Button>
                          </div>
                        </Card>
                      );
                    })}
                  </div>

                  {/* Desktop Vendor Table */}
                  <Card className="hidden overflow-hidden lg:block">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="border-b bg-muted/40 text-xs font-semibold text-muted-foreground">
                          <tr>
                            <th className="px-5 py-3.5 text-start">
                              Boutique Séparée
                            </th>
                            <th className="px-4 py-3.5 text-start">
                              Compte Propriétaire
                            </th>
                            <th className="px-4 py-3.5 text-start">Plan</th>
                            <th className="px-4 py-3.5 text-start">
                              Produits / Cmds
                            </th>
                            <th className="px-4 py-3.5 text-start">Statut</th>
                            <th className="px-5 py-3.5 text-end">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {filteredStores.map((store) => {
                            const sub = getSubscriptionStatus(store);
                            return (
                              <tr key={store.id} className="hover:bg-muted/30">
                                <td className="px-5 py-3.5">
                                  <Link
                                    href={`/${store.slug}`}
                                    target="_blank"
                                    className="inline-flex items-center gap-1.5 font-bold text-[#16192C] hover:text-[#5B3CF5]"
                                  >
                                    {store.name}
                                    <ExternalLink className="h-3.5 w-3.5 opacity-60" />
                                  </Link>
                                  <p className="text-xs font-semibold text-[#5B3CF5]">
                                    /{store.slug}
                                  </p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="font-semibold text-[#16192C]">
                                    {store.owner_name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {store.owner_email}
                                  </p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <Badge
                                    variant={
                                      sub.isPro
                                        ? "solid"
                                        : sub.isExpired
                                          ? "destructive"
                                          : "secondary"
                                    }
                                  >
                                    {sub.isPro
                                      ? `Pro (${sub.daysLeft}j)`
                                      : sub.isExpired
                                        ? "Expiré"
                                        : `Essai (${sub.daysLeft}j)`}
                                  </Badge>
                                  {sub.endDateIso && (
                                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                                      Fin : {formatShortDate(sub.endDateIso)}
                                    </p>
                                  )}
                                </td>
                                <td className="px-4 py-3.5 text-xs font-bold">
                                  {store.products_count} produits •{" "}
                                  {store.orders_count} cmds
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex items-center gap-2">
                                    <Switch
                                      checked={store.is_active}
                                      onCheckedChange={() =>
                                        toggleStoreActive(store)
                                      }
                                    />
                                    <span
                                      className={`text-xs font-bold ${
                                        store.is_active
                                          ? "text-emerald-700"
                                          : "text-slate-500"
                                      }`}
                                    >
                                      {store.is_active
                                        ? tCommon("active")
                                        : tCommon("inactive")}
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-3.5 text-end">
                                  <div className="inline-flex items-center gap-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      asChild
                                      className="h-8 rounded-xl text-xs"
                                    >
                                      <Link
                                        href={`/${store.slug}`}
                                        target="_blank"
                                      >
                                        Ouvrir boutique
                                        <ExternalLink className="h-3 w-3" />
                                      </Link>
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => openPlanModal(store)}
                                      className="h-8 rounded-xl text-xs"
                                    >
                                      Plan / Abonnement
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </Card>
                </TabsContent>

                {/* ==================== TAB 3: DEMANDES PRO ==================== */}
                <TabsContent value="upgrades" className="space-y-3">
                  {requests.length === 0 ? (
                    <Card className="p-10 text-center text-sm text-muted-foreground">
                      {t("noPendingRequests")}
                    </Card>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {requests.map((req) => (
                        <Card
                          key={req.id}
                          className="flex flex-col justify-between gap-3 p-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span className="truncate text-sm font-extrabold text-[#16192C]">
                                {req.store_name || req.store_id}
                              </span>
                              <div className="flex items-center gap-1">
                                <Badge
                                  variant="default"
                                  className="text-[10px] uppercase"
                                >
                                  {req.payment_method}
                                </Badge>
                                <Badge
                                  variant={
                                    req.status === "approved"
                                      ? "success"
                                      : req.status === "rejected"
                                        ? "destructive"
                                        : "warning"
                                  }
                                  className="text-[10px]"
                                >
                                  {req.status}
                                </Badge>
                              </div>
                            </div>
                            <p className="text-[11px] text-muted-foreground">
                              {req.user_email} • <span dir="ltr">{req.phone}</span>{" "}
                              • {formatShortDate(req.created_at, locale)}
                            </p>
                            {req.reference_note && (
                              <p className="rounded-xl bg-muted/50 px-2.5 py-1.5 text-xs text-foreground">
                                « {req.reference_note} »
                              </p>
                            )}
                          </div>

                          {req.status === "pending" && (
                            <div className="grid grid-cols-2 gap-2 pt-1">
                              <Button
                                size="sm"
                                onClick={() => reviewUpgrade(req.id, "approve")}
                                className="h-9 rounded-xl bg-emerald-600 text-xs hover:bg-emerald-700"
                              >
                                <Check className="h-3.5 w-3.5" />
                                Pro (30j)
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => reviewUpgrade(req.id, "reject")}
                                className="h-9 rounded-xl text-xs text-rose-600 hover:bg-rose-50"
                              >
                                <X className="h-3.5 w-3.5" />
                                {t("reject")}
                              </Button>
                            </div>
                          )}
                        </Card>
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </main>
        </div>
      </div>

      {/* SMARTPHONE FLOATING OBSIDIAN GLASS ADMIN BOTTOM DOCK (100 % Admin séparé) */}
      <nav className="chic-dark-dock fixed inset-x-3 bottom-2.5 z-30 rounded-2xl p-1.5 text-white lg:hidden">
        <div className="grid grid-cols-4 items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("accounts")}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold cursor-pointer",
              activeTab === "accounts"
                ? "boutiki-pro-gradient text-white font-extrabold shadow-sm"
                : "text-white/70 hover:text-white"
            )}
          >
            <Users className="h-4 w-4" />
            <span>Comptes</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("stores")}
            className={cn(
              "flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold cursor-pointer",
              activeTab === "stores"
                ? "boutiki-pro-gradient text-white font-extrabold shadow-sm"
                : "text-white/70 hover:text-white"
            )}
          >
            <Store className="h-4 w-4" />
            <span>Boutiques</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("upgrades")}
            className={cn(
              "relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold cursor-pointer",
              activeTab === "upgrades"
                ? "boutiki-pro-gradient text-white font-extrabold shadow-sm"
                : "text-white/70 hover:text-white"
            )}
          >
            <span className="relative">
              <BellRing className="h-4 w-4" />
              {pendingRequests.length > 0 && (
                <span className="absolute -end-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                  {pendingRequests.length}
                </span>
              )}
            </span>
            <span>Demandes Pro</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold text-rose-400 hover:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Quitter</span>
          </button>
        </div>
      </nav>

      {/* Plan Management Dialog */}
      <Dialog
        open={Boolean(editingStore)}
        onOpenChange={(open) => !open && setEditingStore(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Gérer l&apos;abonnement — {editingStore?.name}
            </DialogTitle>
            <DialogDescription>
              Basculez manuellement le vendeur en Plan Pro ou Gratuit avec date
              de fin.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={savePlanChange} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Plan</Label>
              <Select
                value={editPlan}
                onChange={(e) => setEditPlan(e.target.value as PlanType)}
              >
                <option value="free">Gratuit (10 produits max)</option>
                <option value="pro">Pro (25 DT / mois — illimité)</option>
              </Select>
            </div>

            {editPlan === "pro" && (
              <div className="space-y-1.5">
                <Label>Date de fin d&apos;abonnement Pro</Label>
                <Input
                  type="date"
                  required
                  value={editExpires}
                  onChange={(e) => setEditExpires(e.target.value)}
                />
              </div>
            )}

            <Button
              type="submit"
              disabled={savingPlan}
              className="w-full rounded-2xl"
            >
              {savingPlan ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Enregistrer l'abonnement"
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
