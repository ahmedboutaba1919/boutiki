"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  User,
  Phone,
  MapPin,
  Home,
  Tag,
  Check,
  ShoppingCart,
  Loader2,
  X,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "./cart-context";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { TUNISIA_GOVERNORATES } from "@/lib/constants";
import {
  calculateDeliveryFee,
  formatPrice,
  isValidTunisianPhone,
} from "@/lib/utils";
import type { DeliveryZone, Store } from "@/types/database";

interface CheckoutViewProps {
  store: Store;
  deliveryZones: DeliveryZone[];
}

export function CheckoutView({ store, deliveryZones }: CheckoutViewProps) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("checkout");
  const tCommon = useTranslations("common");
  const tStore = useTranslations("storefront");
  const { items, subtotal, clearCart, hydrated } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [governorate, setGovernorate] = useState("Tunis");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");

  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<{
    code: string;
    discountAmount: number;
  } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = useMemo(
    () =>
      calculateDeliveryFee({
        store,
        zones: deliveryZones,
        governorate,
        subtotal,
      }),
    [store, deliveryZones, governorate, subtotal]
  );

  const discountAmount = appliedPromo ? appliedPromo.discountAmount : 0;
  const total = Math.max(
    0,
    Number((subtotal - discountAmount + deliveryFee).toFixed(2))
  );

  async function handleApplyPromo() {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    try {
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          code: promoInput.trim(),
          subtotal,
        }),
      });
      const data = await res.json();
      if (!data.valid) {
        toast.error(data.error || "Code promo invalide");
        return;
      }
      setAppliedPromo({
        code: data.code,
        discountAmount: Number(data.discountAmount),
      });
      toast.success(
        `${t("promoApplied")} (-${formatPrice(data.discountAmount, locale)})`
      );
    } catch {
      toast.error("Erreur lors de la vérification");
    } finally {
      setPromoLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (items.length === 0) {
      toast.error(tStore("cartEmpty"));
      return;
    }
    if (!isValidTunisianPhone(customerPhone)) {
      toast.error(
        "Veuillez entrer votre numéro de téléphone à 8 chiffres (ex: 98 123 456)"
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          storeSlug: store.slug,
          customerName,
          customerPhone,
          governorate,
          address,
          note,
          promoCode: appliedPromo?.code || "",
          notificationChannel: "whatsapp",
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId || null,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Impossible de valider la commande");
        setSubmitting(false);
        return;
      }

      clearCart();
      toast.success(
        `Commande #${data.order.order_number} envoyée à ${store.name} !`
      );
      router.push(`/${store.slug}/order/${data.order.id}`);
    } catch {
      toast.error("Erreur réseau, veuillez réessayer");
      setSubmitting(false);
    }
  }

  if (hydrated && items.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FC] p-6 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-sm">
          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
        </div>
        <h1 className="text-xl font-extrabold text-[#16192C]">
          {tStore("cartEmpty")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {tStore("cartEmptyDesc")}
        </p>
        <Button asChild className="mt-6 rounded-2xl">
          <Link href={`/${store.slug}`}>{t("backToCart")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FC] pb-12">
      <header className="sticky top-0 z-30 border-b border-border/70 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:h-16 sm:px-6">
          <Link
            href={`/${store.slug}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-foreground hover:text-[#5B3CF5]"
          >
            <ArrowLeft className="h-5 w-5 rtl:rotate-180" />
            <span className="hidden sm:inline">{t("backToCart")}</span>
          </Link>
          <h1 className="text-base font-extrabold text-[#16192C] sm:text-lg">
            {t("title")}
          </h1>
          <LanguageSwitcher compact />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-3.5 pt-4 sm:px-6 sm:pt-8">
        {/* 3-Step Visual Progress Bar */}
        <div className="mx-auto mb-5 max-w-md">
          <div className="relative flex items-center justify-between">
            <div className="absolute inset-x-8 top-3.5 h-0.5 bg-slate-200" />
            <div
              className="absolute start-8 top-3.5 h-0.5 w-1/2"
              style={{ backgroundColor: store.primary_color }}
            />

            <div className="relative z-10 flex flex-col items-center gap-1">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-white shadow-xs"
                style={{ backgroundColor: store.primary_color }}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="text-[11px] font-bold text-[#16192C]">
                {t("stepCart")}
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <span
                className="flex h-7 w-7 items-center justify-center rounded-full text-white ring-4 ring-[#5B3CF5]/20 shadow-sm"
                style={{ backgroundColor: store.primary_color }}
              >
                <Check className="h-3.5 w-3.5" />
              </span>
              <span
                className="text-[11px] font-extrabold"
                style={{ color: store.primary_color }}
              >
                {t("stepDelivery")}
              </span>
            </div>

            <div className="relative z-10 flex flex-col items-center gap-1">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-[11px] font-bold text-muted-foreground">
                3
              </span>
              <span className="text-[11px] font-medium text-muted-foreground">
                {t("stepConfirm")}
              </span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="grid gap-5 lg:grid-cols-12 lg:items-start"
        >
          {/* Left column: Customer Form */}
          <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs sm:p-6 lg:col-span-7">
            <h2 className="text-base font-extrabold text-[#16192C] sm:text-lg">
              {t("yourInfo")}
            </h2>

            <div className="mt-4 space-y-3.5">
              {/* Nom complet */}
              <div className="space-y-1">
                <Label htmlFor="customerName" className="text-xs sm:text-sm">
                  {t("fullName")} <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <User className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                  <Input
                    id="customerName"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder={t("fullNamePlaceholder")}
                    className="h-11 rounded-2xl ps-10"
                  />
                </div>
              </div>

              {/* Téléphone WhatsApp + Gouvernorat côte à côte MÊME SUR SMARTPHONE (grid-cols-12) */}
              <div className="grid grid-cols-12 gap-2.5 sm:gap-3">
                <div className="col-span-7 space-y-1 sm:col-span-6">
                  <Label htmlFor="customerPhone" className="text-[11px] sm:text-sm">
                    WhatsApp / Tél <span className="text-rose-500">*</span>
                  </Label>
                  <div className="relative flex items-center">
                    <span
                      dir="ltr"
                      className="inline-flex h-11 items-center gap-1 rounded-s-2xl border border-e-0 border-input bg-muted/60 px-2.5 text-[11px] font-bold text-foreground sm:px-3 sm:text-xs"
                    >
                      <Phone className="hidden h-3.5 w-3.5 text-muted-foreground sm:inline" />
                      +216
                    </span>
                    <Input
                      id="customerPhone"
                      type="tel"
                      inputMode="numeric"
                      required
                      dir="ltr"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder={t("phonePlaceholder")}
                      className="h-11 rounded-s-none rounded-e-2xl px-2.5 text-xs sm:px-3.5 sm:text-sm"
                    />
                  </div>
                </div>

                <div className="col-span-5 space-y-1 sm:col-span-6">
                  <Label htmlFor="governorate" className="text-[11px] sm:text-sm">
                    {t("governorate")} <span className="text-rose-500">*</span>
                  </Label>
                  <Select
                    id="governorate"
                    value={governorate}
                    onChange={(e) => setGovernorate(e.target.value)}
                    icon={<MapPin className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
                    className="h-11 rounded-2xl text-xs sm:text-sm"
                  >
                    {TUNISIA_GOVERNORATES.map((g) => (
                      <option key={g.code} value={g.code}>
                        {locale === "ar" ? `${g.ar} (${g.fr})` : g.fr}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Adresse complète */}
              <div className="space-y-1">
                <Label htmlFor="address" className="text-xs sm:text-sm">
                  {t("address")} <span className="text-rose-500">*</span>
                </Label>
                <div className="relative">
                  <Home className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 text-muted-foreground" />
                  <Input
                    id="address"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder={t("addressPlaceholder")}
                    className="h-11 rounded-2xl ps-10"
                  />
                </div>
              </div>

              {/* Note optionnelle */}
              <div className="space-y-1">
                <Label htmlFor="note" className="text-xs sm:text-sm">
                  {t("note")}
                </Label>
                <Textarea
                  id="note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={t("notePlaceholder")}
                  className="min-h-[60px] rounded-2xl"
                />
              </div>
            </div>
          </div>

          {/* Right column: Order Recap + Single Pro Confirm Button */}
          <div className="rounded-3xl border border-border/80 bg-white p-4 shadow-xs sm:p-6 lg:sticky lg:top-20 lg:col-span-5">
            <h2 className="flex items-center gap-2 text-base font-extrabold text-[#16192C] sm:text-lg">
              <ShoppingCart
                className="h-5 w-5"
                style={{ color: store.primary_color }}
              />
              {t("summary")}
            </h2>

            <ul className="mt-3 divide-y divide-border/70">
              {items.map((item) => {
                const title =
                  locale === "ar" && item.nameAr ? item.nameAr : item.name;
                return (
                  <li key={item.key} className="flex items-center gap-3 py-2.5">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border bg-muted">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={title}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                        {title}
                      </p>
                      {item.variantLabel && (
                        <p className="text-[11px] text-muted-foreground">
                          {item.variantLabel}
                        </p>
                      )}
                      <p className="text-[11px] text-muted-foreground">
                        x{item.quantity}
                      </p>
                    </div>
                    <p className="shrink-0 text-xs sm:text-sm font-extrabold text-foreground">
                      {formatPrice(item.price * item.quantity, locale)}
                    </p>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 space-y-1.5 border-t pt-3 text-xs sm:text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{tStore("subtotal")}</span>
                <span className="font-semibold text-foreground">
                  {formatPrice(subtotal, locale)}
                </span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>
                  {t("deliveryFee")} ({governorate})
                </span>
                <span
                  className={`font-semibold ${
                    deliveryFee === 0 ? "text-emerald-600" : "text-foreground"
                  }`}
                >
                  {deliveryFee === 0
                    ? tCommon("freeShipping")
                    : formatPrice(deliveryFee, locale)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span>
                    {t("discount")} ({appliedPromo?.code})
                  </span>
                  <span className="font-bold">
                    -{formatPrice(discountAmount, locale)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between border-t pt-2.5 text-base sm:text-lg">
                <span className="font-extrabold text-[#16192C]">
                  {t("total")}
                </span>
                <span
                  className="font-extrabold"
                  style={{ color: store.primary_color }}
                >
                  {formatPrice(total, locale)}
                </span>
              </div>
            </div>

            {store.plan === "pro" && (
              <div className="mt-3.5">
                {appliedPromo ? (
                  <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                    <span className="inline-flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5" />
                      {appliedPromo.code} (-{formatPrice(discountAmount, locale)})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedPromo(null);
                        setPromoInput("");
                      }}
                      className="rounded-lg p-1 hover:bg-emerald-100 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute inset-y-0 start-3 my-auto h-3.5 w-3.5 text-muted-foreground" />
                      <Input
                        value={promoInput}
                        onChange={(e) =>
                          setPromoInput(e.target.value.toUpperCase())
                        }
                        placeholder={t("promoPlaceholder")}
                        className="h-10 rounded-xl ps-8 text-xs uppercase"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      disabled={promoLoading || !promoInput.trim()}
                      onClick={handleApplyPromo}
                      className="h-10 rounded-xl px-3.5 text-xs font-bold text-white"
                      style={{ backgroundColor: store.primary_color }}
                    >
                      {promoLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        tCommon("apply")
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Bouton Pro "Confirmer la commande" */}
            <div className="mt-5 space-y-2.5 border-t pt-4">
              <button
                type="submit"
                disabled={submitting}
                className="group relative flex h-14 w-full items-center justify-between overflow-hidden rounded-2xl px-5 text-white shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
                style={{
                  background: `linear-gradient(135deg, ${store.primary_color} 0%, #3B1FA8 100%)`,
                  boxShadow: `0 14px 30px -8px ${store.primary_color}66`,
                }}
              >
                <span className="flex items-center gap-2.5">
                  {submitting ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Sparkles className="h-5 w-5" />
                  )}
                  <span className="text-start">
                    <span className="block text-sm font-extrabold leading-tight">
                      {submitting ? t("submitting") : t("confirmOrder")}
                    </span>
                    <span className="block text-[10px] font-medium text-white/85">
                      {tStore("codBadge")}
                    </span>
                  </span>
                </span>

                <span className="inline-flex items-center gap-1 rounded-xl bg-white/20 px-3 py-1.5 text-xs sm:text-sm font-extrabold backdrop-blur-xs">
                  <span>{formatPrice(total, locale)}</span>
                  <span className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5">
                    →
                  </span>
                </span>
              </button>

              <p className="flex items-center justify-center gap-1.5 text-center text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{t("whatsappRedirectNote")}</span>
              </p>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
