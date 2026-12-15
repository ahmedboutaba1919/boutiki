"use client";

import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  ArrowLeft,
  Check,
  MapPin,
  Phone,
  Package,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, formatTunisianPhone } from "@/lib/utils";
import type { Order, Store } from "@/types/database";

interface OrderConfirmationViewProps {
  store: Store;
  order: Order;
}

export function OrderConfirmationView({
  store,
  order,
}: OrderConfirmationViewProps) {
  const locale = useLocale();
  const t = useTranslations("checkout");
  const tCommon = useTranslations("common");

  return (
    <div className="min-h-screen bg-[#F8F9FC] px-3.5 py-6 sm:py-10">
      <div className="mx-auto max-w-lg space-y-4">
        {/* 3-Step progress complete */}
        <div className="mx-auto max-w-xs">
          <div className="relative flex items-center justify-between">
            <div
              className="absolute inset-x-6 top-3.5 h-0.5"
              style={{ backgroundColor: store.primary_color }}
            />
            {[t("stepCart"), t("stepDelivery"), t("stepConfirm")].map(
              (step) => (
                <div
                  key={step}
                  className="relative z-10 flex flex-col items-center gap-1"
                >
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: store.primary_color }}
                  >
                    <Check className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[11px] font-bold text-foreground">
                    {step}
                  </span>
                </div>
              )
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-border/80 bg-white p-5 text-center shadow-lg sm:p-7">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="mt-3 text-xl font-extrabold text-[#16192C] sm:text-2xl">
            {t("confirmationTitle")}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Votre commande <strong>#{order.order_number}</strong> a bien été
            transmise à la boutique <strong>{store.name}</strong>.
          </p>

          <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
            <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" />
            <span>
              {store.name} vous enverra un message WhatsApp sur le{" "}
              <strong dir="ltr">
                {formatTunisianPhone(order.customer_phone)}
              </strong>{" "}
              pour confirmer la livraison.
            </span>
          </div>

          {/* Récapitulatif commande */}
          <div className="mt-5 rounded-2xl border bg-[#FAF9FF] p-4 text-start text-xs sm:text-sm space-y-2.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5B3CF5]" />
              <div>
                <p className="font-bold text-foreground">
                  {order.customer_name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {order.address}, {order.governorate}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#5B3CF5]" />
              <span dir="ltr" className="text-xs font-semibold">
                {formatTunisianPhone(order.customer_phone)}
              </span>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="border-t pt-2.5 space-y-1.5">
                <p className="flex items-center gap-1.5 text-[11px] font-bold text-muted-foreground uppercase">
                  <Package className="h-3.5 w-3.5" />
                  {t("summary")}
                </p>
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between text-xs"
                  >
                    <span>
                      {item.product_name}
                      {item.variant_label ? ` (${item.variant_label})` : ""} x
                      {item.quantity}
                    </span>
                    <span className="font-bold">
                      {formatPrice(Number(item.line_total), locale)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="border-t pt-2.5 space-y-1 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>{t("deliveryFee")}</span>
                <span>
                  {Number(order.delivery_fee) === 0
                    ? tCommon("freeShipping")
                    : formatPrice(Number(order.delivery_fee), locale)}
                </span>
              </div>
              {Number(order.discount_amount) > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{t("discount")}</span>
                  <span>
                    -{formatPrice(Number(order.discount_amount), locale)}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-1 text-base font-extrabold text-[#16192C]">
                <span>{t("total")}</span>
                <span>{formatPrice(Number(order.total), locale)}</span>
              </div>
            </div>
          </div>

          <Button
            variant="outline"
            asChild
            className="mt-5 w-full rounded-2xl"
          >
            <Link href={`/${store.slug}`}>
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
              {t("backToStore")}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
