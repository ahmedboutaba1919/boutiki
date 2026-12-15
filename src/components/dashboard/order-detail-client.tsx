"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  MessageCircle,
  Printer,
  MapPin,
  Phone,
  User,
  FileText,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OrderStatusBadge } from "@/components/shared/status-badge";
import { ORDER_STATUS_LIST } from "@/lib/constants";
import {
  buildCustomerWhatsAppUrl,
  formatPrice,
  formatShortDate,
  formatTunisianPhone,
} from "@/lib/utils";
import type { Order, OrderStatus, Store } from "@/types/database";

export function OrderDetailClient({
  store,
  initialOrder,
}: {
  store: Store;
  initialOrder: Order;
}) {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const router = useRouter();
  const [order, setOrder] = useState<Order>(initialOrder);
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(null);

  async function handleStatusChange(nextStatus: OrderStatus) {
    if (nextStatus === order.status) return;
    setUpdatingStatus(nextStatus);
    try {
      const res = await fetch(`/api/dashboard/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (!res.ok) {
        toast.error("Erreur lors du changement de statut");
        return;
      }
      setOrder((prev) => ({ ...prev, status: nextStatus }));
      toast.success(`Statut mis à jour : ${t(`status.${nextStatus}`)}`);
      router.refresh();
    } finally {
      setUpdatingStatus(null);
    }
  }

  async function handleConfirmAndSendWhatsApp() {
    // Si la commande est encore "new", on la passe automatiquement en "confirmed"
    const updatedOrder: Order =
      order.status === "new" ? { ...order, status: "confirmed" } : order;

    if (order.status === "new") {
      setOrder(updatedOrder);
      fetch(`/api/dashboard/orders/${order.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "confirmed" }),
      }).then(() => router.refresh());
    }

    const waUrl = buildCustomerWhatsAppUrl(updatedOrder, store.name);
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  const customerWaUrl = buildCustomerWhatsAppUrl(order, store.name);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/orders">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Button>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#16192C]">
                Commande #{order.order_number}
              </h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground">
              {formatShortDate(order.created_at, locale)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="whatsapp"
            onClick={handleConfirmAndSendWhatsApp}
            className="flex-1 sm:flex-none rounded-xl font-extrabold shadow-md"
          >
            <MessageCircle className="h-4 w-4" />
            {order.status === "new"
              ? "Confirmer & Envoyer WhatsApp au client"
              : "Envoyer message WhatsApp au client"}
          </Button>
          <Button variant="outline" asChild className="rounded-xl">
            <Link href={`/dashboard/orders/${order.id}/print`} target="_blank">
              <Printer className="h-4 w-4" />
              {t("printSlip")}
            </Link>
          </Button>
        </div>
      </div>

      {/* Action principale : Envoyer le message WhatsApp de la boutique au client */}
      <Card className="border-emerald-200 bg-gradient-to-r from-emerald-50/90 to-white">
        <CardContent className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center">
          <div className="space-y-0.5">
            <p className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-950">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              Message WhatsApp de la boutique vers {order.customer_name} (
              <span dir="ltr">{formatTunisianPhone(order.customer_phone)}</span>
              )
            </p>
            <p className="text-xs text-emerald-800/85">
              En un clic, envoyez le récapitulatif complet et la confirmation de
              commande depuis votre boutique vers le WhatsApp du client.
            </p>
          </div>
          <Button
            type="button"
            variant="whatsapp"
            onClick={handleConfirmAndSendWhatsApp}
            className="shrink-0 rounded-xl font-extrabold shadow-sm"
          >
            <MessageCircle className="h-4 w-4" />
            Envoyer WhatsApp au client
          </Button>
        </CardContent>
      </Card>

      {/* 1-Click Status Switcher */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">
            Changer le statut de la commande
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {ORDER_STATUS_LIST.map((st) => {
              const active = order.status === st;
              const loading = updatingStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  disabled={updatingStatus !== null}
                  onClick={() => handleStatusChange(st)}
                  className={`flex h-11 items-center justify-center gap-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    active
                      ? "border-[#5B3CF5] bg-[#5B3CF5] text-white shadow-sm"
                      : "bg-white text-foreground hover:bg-muted"
                  }`}
                >
                  {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {t(`status.${st}`)}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Products */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle className="text-base">Produits commandés</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <ul className="divide-y">
              {(order.items || []).map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border bg-muted">
                    {item.product_image && (
                      <Image
                        src={item.product_image}
                        alt={item.product_name}
                        fill
                        className="object-cover"
                        sizes="56px"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-sm text-foreground">
                      {item.product_name}
                    </p>
                    {item.variant_label && (
                      <p className="text-xs text-muted-foreground">
                        {item.variant_label}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {formatPrice(Number(item.unit_price), locale)} ×{" "}
                      {item.quantity}
                    </p>
                  </div>
                  <p className="font-extrabold text-sm">
                    {formatPrice(Number(item.line_total), locale)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Sous-total</span>
                <span>{formatPrice(order.subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Livraison ({order.governorate})</span>
                <span>
                  {order.delivery_fee === 0
                    ? "Gratuite"
                    : formatPrice(order.delivery_fee, locale)}
                </span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    Remise {order.promo_code ? `(${order.promo_code})` : ""}
                  </span>
                  <span>-{formatPrice(order.discount_amount, locale)}</span>
                </div>
              )}
              <div className="flex justify-between border-t pt-3 text-lg font-extrabold text-[#16192C]">
                <span>Total à encaisser (COD)</span>
                <span className="text-[#5B3CF5]">
                  {formatPrice(order.total, locale)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Client Info */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="text-base">Informations client</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <User className="mt-0.5 h-4 w-4 text-[#5B3CF5]" />
              <div>
                <p className="text-xs text-muted-foreground">Nom</p>
                <p className="font-bold">{order.customer_name}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 text-[#5B3CF5]" />
              <div>
                <p className="text-xs text-muted-foreground">
                  Téléphone / WhatsApp du client
                </p>
                <a
                  href={customerWaUrl}
                  target="_blank"
                  rel="noreferrer"
                  dir="ltr"
                  className="font-bold text-[#25D366] hover:underline"
                >
                  {formatTunisianPhone(order.customer_phone)}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 text-[#5B3CF5]" />
              <div>
                <p className="text-xs text-muted-foreground">Adresse</p>
                <p className="font-bold">{order.governorate}</p>
                <p className="text-muted-foreground">{order.address}</p>
              </div>
            </div>
            {order.note && (
              <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-3 text-amber-950">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="text-xs font-bold">Note du client</p>
                  <p className="text-xs">{order.note}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
