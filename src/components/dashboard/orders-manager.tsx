"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  Search,
  Download,
  Crown,
  ChevronRight,
  Calendar,
  ShoppingBag,
  MessageCircle,
  MapPin,
  Phone,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { ORDER_STATUS_LIST } from "@/lib/constants";
import {
  buildCustomerWhatsAppUrl,
  formatPrice,
  formatShortDate,
  formatTunisianPhone,
} from "@/lib/utils";
import type { Order, OrderStatus, Store } from "@/types/database";

export function OrdersManager({
  store,
  orders,
}: {
  store: Store;
  orders: Order[];
}) {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");

  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (dateFilter && !o.created_at.startsWith(dateFilter)) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchName = o.customer_name.toLowerCase().includes(q);
        const matchPhone = o.customer_phone.toLowerCase().includes(q);
        const matchNum = String(o.order_number).includes(q);
        if (!matchName && !matchPhone && !matchNum) return false;
      }
      return true;
    });
  }, [orders, statusFilter, search, dateFilter]);

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <div className="flex items-center justify-between gap-2.5">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {t("ordersTitle")}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {filtered.length} / {orders.length}{" "}
            {locale === "ar" ? "طلب" : "commandes"}
          </p>
        </div>

        {store.plan === "pro" ? (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-9 rounded-xl border-slate-200 bg-white text-xs font-bold shadow-2xs sm:h-10"
          >
            <a href="/api/orders/export" download>
              <Download className="h-3.5 w-3.5 text-[#5B3CF5]" />
              {t("exportCsv")}
            </a>
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            asChild
            className="h-9 rounded-xl border-amber-200 bg-amber-50/80 text-xs font-bold text-amber-800 hover:bg-amber-100 sm:h-10"
          >
            <Link href="/dashboard/subscription">
              <Crown className="h-3.5 w-3.5" />
              {t("exportCsv")} (Pro)
            </Link>
          </Button>
        )}
      </div>

      {/* Status filter pills (horizontally scrollable on mobile) */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors sm:px-3.5 sm:text-xs cursor-pointer ${
            statusFilter === "all"
              ? "bg-[#5B3CF5] text-white shadow-xs"
              : "border border-slate-200/90 bg-white text-slate-600 hover:text-slate-900"
          }`}
        >
          {tCommon("all")} ({orders.length})
        </button>
        {ORDER_STATUS_LIST.map((st) => {
          const count = orders.filter((o) => o.status === st).length;
          return (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors sm:px-3.5 sm:text-xs cursor-pointer ${
                statusFilter === st
                  ? "bg-[#5B3CF5] text-white shadow-xs"
                  : "border border-slate-200/90 bg-white text-slate-600 hover:text-slate-900"
              }`}
            >
              {t(`status.${st}`)} ({count})
            </button>
          );
        })}
      </div>

      {/* Search & Date filters */}
      <div className="grid grid-cols-12 gap-2 sm:gap-3">
        <div className="relative col-span-7 sm:col-span-8">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-3.5 w-3.5 text-slate-400 sm:h-4 sm:w-4" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              locale === "ar" ? "الاسم، الهاتف أو رقم الطلب..." : "Nom, tél ou #cmd..."
            }
            className="h-9.5 rounded-xl border-slate-200/90 bg-white ps-8.5 text-xs shadow-2xs sm:h-10.5 sm:text-sm"
          />
        </div>
        <div className="relative col-span-5 sm:col-span-4">
          <Calendar className="pointer-events-none absolute inset-y-0 start-2.5 my-auto hidden h-4 w-4 text-slate-400 sm:block" />
          <Input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-9.5 rounded-xl border-slate-200/90 bg-white px-2.5 text-xs shadow-2xs sm:h-10.5 sm:ps-9 sm:text-sm"
          />
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-slate-200/85 p-8 text-center shadow-2xs">
          <ShoppingBag className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-2.5 text-sm font-bold text-[#121526]">
            {t("noOrdersYet")}
          </p>
          <p className="mt-1 text-xs text-slate-500">{t("noOrdersDesc")}</p>
        </Card>
      ) : (
        <>
          {/* Chic Smartphone Executive Order Cards (Clean, spacious, 1-tap WhatsApp & Detail) */}
          <div className="space-y-2.5 lg:hidden">
            {filtered.map((order) => {
              const waUrl = buildCustomerWhatsAppUrl(order, store.name);
              const itemsCount = (order.items || []).reduce(
                (sum, it) => sum + it.quantity,
                0
              );
              return (
                <div
                  key={order.id}
                  className="chic-card overflow-hidden rounded-2xl p-3 transition-colors active:bg-slate-50/50"
                >
                  <Link href={`/dashboard/orders/${order.id}`} className="block">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold text-[#121526]">
                          #{order.order_number}
                        </span>
                        <OrderStatusBadge
                          status={order.status}
                          className="px-2 py-0.5 text-[10px]"
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-400">
                        {formatShortDate(order.created_at, locale)}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#121526]">
                          {order.customer_name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3 text-slate-400" />
                            {order.governorate}
                          </span>
                          <span
                            className="inline-flex items-center gap-1"
                            dir="ltr"
                          >
                            <Phone className="h-3 w-3 text-slate-400" />
                            {formatTunisianPhone(order.customer_phone)}
                          </span>
                        </div>
                      </div>

                      <div className="shrink-0 text-end">
                        <p className="text-sm font-extrabold text-[#5B3CF5]">
                          {formatPrice(order.total, locale)}
                        </p>
                        {itemsCount > 0 && (
                          <p className="text-[10px] font-medium text-slate-400">
                            {itemsCount}{" "}
                            {locale === "ar" ? "منتجات" : "art."}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>

                  <div className="mt-2.5 flex items-center gap-2 border-t border-slate-100 pt-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 text-xs font-extrabold text-white shadow-2xs transition-transform active:scale-[0.98]"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{t("contactCustomerWa")}</span>
                    </a>
                    <Link
                      href={`/dashboard/orders/${order.id}`}
                      className="inline-flex h-8 items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
                    >
                      <span>{locale === "ar" ? "التفاصيل" : "Détails"}</span>
                      <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <Card className="hidden overflow-hidden rounded-2xl border-slate-200/85 shadow-2xs lg:block">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-slate-50/80 text-xs font-semibold text-slate-500">
                  <tr>
                    <th className="px-5 py-3.5 text-start">#</th>
                    <th className="px-4 py-3.5 text-start">Date</th>
                    <th className="px-4 py-3.5 text-start">Client</th>
                    <th className="px-4 py-3.5 text-start">Téléphone</th>
                    <th className="px-4 py-3.5 text-start">Gouvernorat</th>
                    <th className="px-4 py-3.5 text-start">Total</th>
                    <th className="px-4 py-3.5 text-start">Statut</th>
                    <th className="px-5 py-3.5 text-end">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((order) => {
                    const waUrl = buildCustomerWhatsAppUrl(order, store.name);
                    return (
                      <tr
                        key={order.id}
                        className="transition-colors hover:bg-slate-50/60"
                      >
                        <td className="px-5 py-3.5 font-extrabold text-[#5B3CF5]">
                          <Link
                            href={`/dashboard/orders/${order.id}`}
                            className="hover:underline"
                          >
                            #{order.order_number}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 text-slate-500">
                          {formatShortDate(order.created_at, locale)}
                        </td>
                        <td className="px-4 py-3.5 font-semibold text-[#121526]">
                          {order.customer_name}
                        </td>
                        <td
                          className="px-4 py-3.5 text-slate-500"
                          dir="ltr"
                        >
                          {formatTunisianPhone(order.customer_phone)}
                        </td>
                        <td className="px-4 py-3.5 text-slate-600">
                          {order.governorate}
                        </td>
                        <td className="px-4 py-3.5 font-extrabold text-[#121526]">
                          {formatPrice(order.total, locale)}
                        </td>
                        <td className="px-4 py-3.5">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-3.5 text-end">
                          <div className="inline-flex items-center gap-2">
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
                            <Button
                              size="sm"
                              variant="outline"
                              asChild
                              className="h-8 rounded-xl text-xs"
                            >
                              <Link href={`/dashboard/orders/${order.id}`}>
                                {locale === "ar" ? "التفاصيل" : "Détails"}
                              </Link>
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
        </>
      )}
    </div>
  );
}
