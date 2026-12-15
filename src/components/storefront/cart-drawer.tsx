"use client";

import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { useCart } from "./cart-context";
import { formatPrice } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { Store } from "@/types/database";

export function CartDrawer({ store }: { store: Store }) {
  const locale = useLocale();
  const t = useTranslations("storefront");
  const {
    items,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
    subtotal,
    itemCount,
  } = useCart();

  const freeThreshold = store.free_delivery_threshold
    ? Number(store.free_delivery_threshold)
    : null;
  const remainingForFree =
    freeThreshold && subtotal < freeThreshold ? freeThreshold - subtotal : 0;

  return (
    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
      <SheetContent side="right" className="p-0">
        <SheetHeader className="bg-white">
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" style={{ color: store.primary_color }} />
            <span>{t("cartTitle")}</span>
            {itemCount > 0 && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-bold text-white"
                style={{ backgroundColor: store.primary_color }}
              >
                {itemCount}
              </span>
            )}
          </SheetTitle>
        </SheetHeader>

        {/* Free delivery progress bar */}
        {freeThreshold && items.length > 0 && (
          <div className="border-b bg-[#F8F7FF] px-5 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#4C2DE0]">
              <Truck className="h-4 w-4 shrink-0" />
              {remainingForFree > 0 ? (
                <span>
                  {locale === "ar"
                    ? `أضف ${formatPrice(remainingForFree, locale)} للحصول على توصيل مجاني`
                    : `Plus que ${formatPrice(remainingForFree, locale)} pour la livraison gratuite !`}
                </span>
              ) : (
                <span className="text-emerald-700">{t("freeDeliveryUnlocked")}</span>
              )}
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / freeThreshold) * 100)}%`,
                  backgroundColor:
                    remainingForFree === 0 ? "#10B981" : store.primary_color,
                }}
              />
            </div>
          </div>
        )}

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-foreground">{t("cartEmpty")}</p>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                {t("cartEmptyDesc")}
              </p>
              <Button
                variant="outline"
                className="mt-5 rounded-xl"
                onClick={() => setDrawerOpen(false)}
              >
                {t("continueShopping")}
              </Button>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {items.map((item) => {
                const title =
                  locale === "ar" && item.nameAr ? item.nameAr : item.name;
                return (
                  <li
                    key={item.key}
                    className="flex gap-3 rounded-2xl border border-border/80 bg-white p-3 shadow-2xs"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={title}
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                          <ShoppingBag className="h-6 w-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-foreground">
                            {title}
                          </p>
                          {item.variantLabel && (
                            <p className="text-xs text-muted-foreground">
                              {item.variantLabel}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(item.key)}
                          aria-label="Supprimer"
                          className="rounded-lg p-1 text-muted-foreground hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <p
                          className="text-sm font-extrabold"
                          style={{ color: store.primary_color }}
                        >
                          {formatPrice(item.price * item.quantity, locale)}
                        </p>

                        <div className="inline-flex items-center gap-1 rounded-xl border bg-muted/40 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Moins"
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-foreground shadow-2xs hover:bg-muted cursor-pointer"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Plus"
                            className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-foreground shadow-2xs hover:bg-muted cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Sticky footer Pro */}
        {items.length > 0 && (
          <div className="border-t bg-white p-5 pb-safe space-y-3">
            <div className="flex items-center justify-between text-base">
              <span className="font-medium text-muted-foreground">
                {t("subtotal")}
              </span>
              <span className="text-lg font-extrabold text-foreground">
                {formatPrice(subtotal, locale)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("codBadge")} • Confirmation directe WhatsApp / Messenger
            </p>
            <Link
              href={`/${store.slug}/checkout`}
              onClick={() => setDrawerOpen(false)}
              className="group flex h-13 w-full items-center justify-between rounded-2xl px-5 text-white shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98]"
              style={{
                backgroundColor: store.primary_color,
                boxShadow: `0 12px 26px -6px ${store.primary_color}66, inset 0 1px 0 rgba(255,255,255,0.24)`,
              }}
            >
              <span className="flex items-center gap-2 text-sm sm:text-base font-extrabold">
                <ShoppingBag className="h-4.5 w-4.5" />
                <span>{t("checkoutBtn")}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 px-3 py-1 text-xs sm:text-sm font-extrabold">
                <span>{formatPrice(subtotal, locale)}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180" />
              </span>
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
