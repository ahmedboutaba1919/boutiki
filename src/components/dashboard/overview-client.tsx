"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  ShoppingBag,
  TrendingUp,
  Clock,
  Package,
  Plus,
  ExternalLink,
  Copy,
  ChevronRight,
  Crown,
  AlertTriangle,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import {
  buildCustomerWhatsAppUrl,
  formatPrice,
  formatShortDate,
  getInitials,
  getSubscriptionStatus,
} from "@/lib/utils";
import type { Order, Product, Profile, Store } from "@/types/database";

interface OverviewClientProps {
  user: Profile;
  store: Store;
  products: Product[];
  orders: Order[];
}

export function OverviewClient({
  user,
  store,
  products,
  orders,
}: OverviewClientProps) {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const [range, setRange] = useState<7 | 30>(30);

  const firstName = user.full_name?.split(" ")[0] || "Vendeur";
  const sub = getSubscriptionStatus(store);

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const todayOrders = orders.filter((o) =>
      o.created_at.startsWith(todayStr)
    ).length;

    const monthOrders = orders.filter(
      (o) => new Date(o.created_at) >= thirtyDaysAgo
    );

    const monthRevenue = monthOrders
      .filter((o) => o.status !== "cancelled" && o.status !== "returned")
      .reduce((sum, o) => sum + Number(o.total), 0);

    const pendingOrders = orders.filter(
      (o) => o.status === "new" || o.status === "confirmed"
    ).length;

    const activeProducts = products.filter((p) => p.is_active).length;

    return {
      todayOrders,
      monthOrdersCount: monthOrders.length,
      monthRevenue,
      pendingOrders,
      productsCount: products.length,
      activeProducts,
    };
  }, [orders, products]);

  // Données Recharts sur 7 ou 30 jours
  const chartData = useMemo(() => {
    const days: { dateKey: string; label: string; revenue: number; count: number }[] =
      [];
    const now = new Date();
    for (let i = range - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(locale === "ar" ? "ar-TN" : "fr-FR", {
        day: "numeric",
        month: range === 7 ? undefined : "short",
        weekday: range === 7 ? "short" : undefined,
      });
      days.push({ dateKey, label, revenue: 0, count: 0 });
    }

    const map = new Map(days.map((d) => [d.dateKey, d]));
    for (const o of orders) {
      if (o.status === "cancelled" || o.status === "returned") continue;
      const key = o.created_at.slice(0, 10);
      const bucket = map.get(key);
      if (bucket) {
        bucket.revenue = Number((bucket.revenue + Number(o.total)).toFixed(2));
        bucket.count += 1;
      }
    }

    return days;
  }, [orders, range, locale]);

  const periodRevenue = useMemo(
    () => chartData.reduce((sum, d) => sum + d.revenue, 0),
    [chartData]
  );

  // Top produits les plus vendus
  const topProducts = useMemo(() => {
    const counts = new Map<
      string,
      { name: string; image?: string | null; sold: number; revenue: number }
    >();
    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const item of o.items || []) {
        const key = item.product_id || item.product_name;
        const curr = counts.get(key) || {
          name: item.product_name,
          image: item.product_image,
          sold: 0,
          revenue: 0,
        };
        curr.sold += item.quantity;
        curr.revenue += Number(item.line_total);
        counts.set(key, curr);
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.sold - a.sold)
      .slice(0, 4);
  }, [orders]);

  async function copyLink() {
    const url = `${window.location.origin}/${store.slug}`;
    await navigator.clipboard.writeText(url);
    toast.success(tCommon("linkCopied"));
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Desktop Executive Greeting & Quick Actions */}
      <div className="hidden items-center justify-between gap-4 sm:flex">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#121526]">
            {t("greeting", { name: firstName })}
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">{t("overviewSub")}</p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            onClick={copyLink}
            className="h-10 rounded-xl border-slate-200 bg-white text-xs font-bold shadow-2xs sm:text-sm"
          >
            <Copy className="h-4 w-4 text-[#5B3CF5]" />
            {tCommon("copyLink")}
          </Button>
          <Button
            asChild
            className="boutiki-pro-gradient h-10 rounded-xl border-0 text-xs font-extrabold text-white sm:text-sm"
          >
            <Link href="/dashboard/products/new">
              <Plus className="h-4 w-4" />
              {t("addProduct")}
            </Link>
          </Button>
        </div>
      </div>

      {/* Smartphone Chic Executive Command Card */}
      <div className="relative overflow-hidden rounded-2xl border border-[#282254] bg-gradient-to-br from-[#111428] via-[#1C1842] to-[#34207E] p-3.5 text-white shadow-[0_14px_32px_-10px_rgba(24,20,58,0.45)] sm:hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-10 h-32 w-32 rounded-full bg-[#7C5CFF]/25 blur-2xl"
        />

        <div className="relative flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-white/70">
              {t("greeting", { name: firstName })}
            </p>
            <p className="mt-0.5 truncate text-base font-extrabold tracking-tight text-white">
              {formatPrice(stats.monthRevenue, locale)}
              <span className="ms-1.5 text-[10px] font-semibold text-emerald-300">
                • 30j
              </span>
            </p>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
              store.is_active
                ? "bg-emerald-400/20 text-emerald-200 ring-1 ring-emerald-400/30"
                : "bg-white/10 text-white/70"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                store.is_active ? "bg-emerald-400" : "bg-slate-400"
              }`}
            />
            {store.is_active ? t("storeActive") : t("storeInactive")}
          </span>
        </div>

        {/* Shareable Store URL Pill + 1-tap Copy & Open */}
        <div className="relative mt-3 flex items-center justify-between gap-1.5 rounded-xl border border-white/12 bg-white/10 p-1.5 ps-3 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-md text-[9px] font-extrabold text-white"
              style={{ backgroundColor: store.primary_color }}
            >
              {getInitials(store.name)}
            </span>
            <span className="truncate text-[11px] font-bold text-white/90">
              boutiki.tn/{store.slug}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={copyLink}
              className="inline-flex h-7 items-center gap-1 rounded-lg bg-white px-2.5 text-[10.5px] font-extrabold text-[#121526] shadow-2xs transition-transform active:scale-95 cursor-pointer"
            >
              <Copy className="h-3 w-3 text-[#5B3CF5]" />
              <span>{locale === "ar" ? "نسخ" : "Copier"}</span>
            </button>
            <Link
              href={`/${store.slug}`}
              target="_blank"
              aria-label={tCommon("viewStore")}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/12 text-white transition-transform active:scale-95"
            >
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Slim Chic Free Trial / Subscription Status Strip */}
      {!sub.isPro && (
        <div
          className={`rounded-2xl border px-3.5 py-2.5 sm:p-4 ${
            sub.isExpired
              ? "border-rose-200 bg-rose-50/90 text-rose-950"
              : "border-[#5B3CF5]/15 bg-white shadow-2xs"
          }`}
        >
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                  sub.isExpired
                    ? "bg-rose-100 text-rose-600"
                    : "bg-[#F2EEFF] text-[#5B3CF5]"
                }`}
              >
                {sub.isExpired ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-[#121526] sm:text-sm">
                  {sub.isExpired
                    ? locale === "ar"
                      ? "انتهت الفترة التجريبية المجانية"
                      : "Votre essai gratuit de 15 jours est terminé"
                    : locale === "ar"
                      ? `التجربة المجانية: متبقي ${sub.daysLeft} يوم`
                      : `Essai gratuit : ${sub.daysLeft}j restant${sub.daysLeft > 1 ? "s" : ""}`}
                </p>
                {!sub.isExpired && (
                  <div className="mt-1 h-1 w-28 overflow-hidden rounded-full bg-slate-100 sm:w-44">
                    <div
                      className="h-full rounded-full bg-[#5B3CF5]"
                      style={{ width: `${sub.progressPercent}%` }}
                    />
                  </div>
                )}
              </div>
            </div>

            <Button
              size="sm"
              asChild
              className={`h-8 shrink-0 rounded-xl px-3 text-[11px] font-extrabold sm:h-9 sm:text-xs ${
                sub.isExpired ? "bg-rose-600 hover:bg-rose-700" : ""
              }`}
            >
              <Link href="/dashboard/subscription">
                <Crown className="h-3.5 w-3.5" />
                <span>{t("upgradeToPro")}</span>
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* 2x2 CHIC BENTO KPI CARDS ON SMARTPHONE, 4-COL ON DESKTOP (Readable, spacious, zero truncation!) */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-4">
        <div className="chic-card relative overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:h-9.5 sm:w-9.5">
              <TrendingUp className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700">
              30 {locale === "ar" ? "يوماً" : "jours"}
            </span>
          </div>
          <p className="mt-2.5 truncate text-base font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {formatPrice(stats.monthRevenue, locale)}
          </p>
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {t("kpiMonthRevenue")}
          </p>
        </div>

        <div className="chic-card relative overflow-hidden rounded-2xl p-3 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#F2EEFF] text-[#5B3CF5] sm:h-9.5 sm:w-9.5">
              <ShoppingBag className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <span className="rounded-full bg-[#F2EEFF] px-2 py-0.5 text-[9.5px] font-bold text-[#5B3CF5]">
              +{stats.todayOrders} {locale === "ar" ? "اليوم" : "auj."}
            </span>
          </div>
          <p className="mt-2.5 text-base font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {stats.monthOrdersCount}
          </p>
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {t("kpiMonthOrders")}
          </p>
        </div>

        <Link
          href="/dashboard/orders"
          className="chic-card group relative overflow-hidden rounded-2xl p-3 transition-colors hover:border-amber-300/70 sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600 sm:h-9.5 sm:w-9.5">
              <Clock className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
          </div>
          <p className="mt-2.5 text-base font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {stats.pendingOrders}
          </p>
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {t("kpiPending")}
          </p>
        </Link>

        <Link
          href="/dashboard/products"
          className="chic-card group relative overflow-hidden rounded-2xl p-3 transition-colors hover:border-[#5B3CF5]/35 sm:p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-50 text-sky-600 sm:h-9.5 sm:w-9.5">
              <Package className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
            </span>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[9.5px] font-bold text-slate-600">
              {stats.activeProducts} {locale === "ar" ? "نشط" : "actifs"}
            </span>
          </div>
          <p className="mt-2.5 text-base font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {stats.productsCount}
          </p>
          <p className="mt-0.5 truncate text-[11px] font-medium text-slate-500 sm:text-xs">
            {t("kpiProducts")}
          </p>
        </Link>
      </div>

      {/* Sales Analytics Chart + Top Products */}
      <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
        <Card className="overflow-hidden rounded-2xl border-slate-200/85 shadow-2xs lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2 sm:p-6 sm:pb-3">
            <div>
              <CardTitle className="text-sm font-extrabold text-[#121526] sm:text-base">
                {range === 7 ? t("salesChart7") : t("salesChart30")}
              </CardTitle>
              <p className="mt-0.5 text-xs font-bold text-[#5B3CF5]">
                {formatPrice(periodRevenue, locale)}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-0.5 text-[11px] font-bold sm:text-xs">
              <button
                type="button"
                onClick={() => setRange(7)}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  range === 7
                    ? "bg-white text-[#5B3CF5] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t("last7Days")}
              </button>
              <button
                type="button"
                onClick={() => setRange(30)}
                className={`rounded-lg px-2.5 py-1 transition-all cursor-pointer ${
                  range === 30
                    ? "bg-white text-[#5B3CF5] shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {t("last30Days")}
              </button>
            </div>
          </CardHeader>
          <CardContent className="p-3 pt-1 sm:p-6 sm:pt-2">
            <div className="h-44 w-full sm:h-62" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{ top: 8, right: 6, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="boutikiSalesGrad"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="5%" stopColor="#5B3CF5" stopOpacity={0.26} />
                      <stop offset="95%" stopColor="#5B3CF5" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EEF1F7" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 10.5, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    tick={{ fontSize: 10.5, fill: "#64748B" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
                      fontSize: "12px",
                      fontWeight: 700,
                    }}
                    formatter={(val: number) => [formatPrice(val, locale), "CA"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#5B3CF5"
                    strokeWidth={2.5}
                    fill="url(#boutikiSalesGrad)"
                    activeDot={{ r: 5, fill: "#5B3CF5", stroke: "#fff", strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card className="overflow-hidden rounded-2xl border-slate-200/85 shadow-2xs lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2 sm:p-6 sm:pb-3">
            <CardTitle className="text-sm font-extrabold text-[#121526] sm:text-base">
              {t("topProducts")}
            </CardTitle>
            <Link
              href="/dashboard/products"
              className="text-xs font-bold text-[#5B3CF5] hover:underline"
            >
              {tCommon("viewAll")}
            </Link>
          </CardHeader>
          <CardContent className="p-4 pt-2 sm:p-6 sm:pt-2">
            {topProducts.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-500 sm:text-sm">
                {t("noOrdersYet")}
              </p>
            ) : (
              <ul className="space-y-2.5">
                {topProducts.map((item, idx) => (
                  <li
                    key={item.name}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 p-2"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-[#5B3CF5] shadow-2xs">
                      {idx + 1}
                    </span>
                    <div className="relative h-9.5 w-9.5 shrink-0 overflow-hidden rounded-lg border border-slate-200/70 bg-white">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-cover"
                          sizes="40px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-300">
                          <Package className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#121526]">
                        {item.name}
                      </p>
                      <p className="truncate text-[10.5px] font-medium text-slate-500">
                        {item.sold} {locale === "ar" ? "مبيعات" : "vendus"}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-extrabold text-[#121526]">
                      {formatPrice(item.revenue, locale)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="overflow-hidden rounded-2xl border-slate-200/85 shadow-2xs">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 pb-2 sm:p-6 sm:pb-3">
          <CardTitle className="text-sm font-extrabold text-[#121526] sm:text-base">
            {t("recentOrders")}
          </CardTitle>
          <Link
            href="/dashboard/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#5B3CF5] hover:underline"
          >
            {tCommon("viewAll")}
            <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
          </Link>
        </CardHeader>
        <CardContent className="p-3 pt-1 sm:p-6 sm:pt-2">
          {orders.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-bold text-slate-800">
                {t("noOrdersYet")}
              </p>
              <p className="mt-1 text-xs text-slate-500">{t("noOrdersDesc")}</p>
            </div>
          ) : (
            <>
              {/* Sleek Smartphone Executive Order Rows */}
              <div className="space-y-2 lg:hidden">
                {orders.slice(0, 5).map((order) => {
                  const waUrl = buildCustomerWhatsAppUrl(order, store.name);
                  return (
                    <div
                      key={order.id}
                      className="flex items-center justify-between gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/40 p-2.5 transition-colors hover:bg-slate-50"
                    >
                      <Link
                        href={`/dashboard/orders/${order.id}`}
                        className="min-w-0 flex-1"
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-[#121526]">
                            #{order.order_number}
                          </span>
                          <OrderStatusBadge
                            status={order.status}
                            className="px-1.5 py-0 text-[9.5px]"
                          />
                          <span className="text-[10px] text-slate-400">
                            • {formatShortDate(order.created_at, locale)}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <p className="truncate text-xs font-semibold text-slate-700">
                            {order.customer_name}{" "}
                            <span className="text-[10.5px] font-normal text-slate-400">
                              ({order.governorate})
                            </span>
                          </p>
                        </div>
                      </Link>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className="text-xs font-extrabold text-[#5B3CF5]">
                          {formatPrice(order.total, locale)}
                        </span>
                        <a
                          href={waUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label="WhatsApp"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#16A34A] transition-colors hover:bg-[#25D366] hover:text-white"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <Link
                          href={`/dashboard/orders/${order.id}`}
                          aria-label="Détails"
                          className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600"
                        >
                          <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-start text-xs font-semibold text-slate-500">
                      <th className="pb-3 text-start">#</th>
                      <th className="pb-3 text-start">Date</th>
                      <th className="pb-3 text-start">Client</th>
                      <th className="pb-3 text-start">Gouvernorat</th>
                      <th className="pb-3 text-start">Total</th>
                      <th className="pb-3 text-start">Statut</th>
                      <th className="pb-3 text-end">WhatsApp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.slice(0, 6).map((order) => {
                      const waUrl = buildCustomerWhatsAppUrl(order, store.name);
                      return (
                        <tr
                          key={order.id}
                          className="transition-colors hover:bg-slate-50/80"
                        >
                          <td className="py-3 font-extrabold">
                            <Link
                              href={`/dashboard/orders/${order.id}`}
                              className="text-[#5B3CF5] hover:underline"
                            >
                              #{order.order_number}
                            </Link>
                          </td>
                          <td className="py-3 text-slate-500">
                            {formatShortDate(order.created_at, locale)}
                          </td>
                          <td className="py-3 font-semibold text-[#121526]">
                            {order.customer_name}
                          </td>
                          <td className="py-3 text-slate-500">
                            {order.governorate}
                          </td>
                          <td className="py-3 font-extrabold text-[#121526]">
                            {formatPrice(order.total, locale)}
                          </td>
                          <td className="py-3">
                            <OrderStatusBadge status={order.status} />
                          </td>
                          <td className="py-3 text-end">
                            <Button
                              size="sm"
                              variant="whatsapp"
                              asChild
                              className="h-8 rounded-xl text-xs"
                            >
                              <a href={waUrl} target="_blank" rel="noreferrer">
                                <MessageCircle className="h-3.5 w-3.5" />
                                WhatsApp
                              </a>
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
