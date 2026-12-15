"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowLeft,
  ShoppingBag,
  Heart,
  Minus,
  Plus,
  Truck,
  ShieldCheck,
  Check,
  Share2,
  MessageCircle,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "./cart-context";
import { CartDrawer } from "./cart-drawer";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import {
  getStorePatternClass,
  getStoreUniverse,
  resolveStoreCustomization,
  resolveStoreTypography,
} from "@/lib/constants";
import { formatPrice } from "@/lib/utils";
import type { Product, ProductVariant, Store } from "@/types/database";

interface ProductDetailViewProps {
  store: Store;
  product: Product;
  related: Product[];
}

export function ProductDetailView({
  store,
  product,
  related,
}: ProductDetailViewProps) {
  const locale = useLocale();
  const router = useRouter();
  const t = useTranslations("storefront");
  const tCommon = useTranslations("common");
  const { addItem, itemCount, setDrawerOpen, favorites, toggleFavorite } =
    useCart();

  const custom = useMemo(() => resolveStoreCustomization(store), [store]);
  const universe = useMemo(
    () =>
      getStoreUniverse(store.theme_universe, store.name, store.primary_color),
    [store.theme_universe, store.name, store.primary_color]
  );
  const isDark = universe.mode === "dark";
  const accentColor = store.primary_color || universe.defaultAccent;
  const typo = useMemo(
    () =>
      resolveStoreTypography(custom, locale === "ar", {
        titleColor: universe.textPrimary,
        heroTitleColor: universe.textPrimary,
        accentColor,
        bodyColor: universe.textMuted,
        heroBodyColor: universe.textMuted,
        priceColor: accentColor,
        buttonTextColor: universe.buttonText,
      }),
    [custom, locale, universe, accentColor]
  );
  const cardDepthClass = isDark ? "store-card-dark" : "store-card-light";
  const patternClass = getStorePatternClass(universe.pattern || "silk", isDark);

  const images = useMemo(() => {
    const imgs = (product.images || []).slice(0, 5);
    return imgs.length > 0 ? imgs : [];
  }, [product.images]);

  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);

  const title =
    locale === "ar" && product.name_ar ? product.name_ar : product.name;
  const description =
    locale === "ar" && product.description_ar
      ? product.description_ar
      : product.description;

  const finalPrice =
    Number(product.price) + Number(selectedVariant?.price_adjustment || 0);
  const isOutOfStock =
    product.track_stock && product.stock != null && product.stock <= 0;
  const isFav = favorites.includes(product.id);
  const hasDiscount =
    product.compare_at_price != null && product.compare_at_price > finalPrice;
  const discountPct = hasDiscount
    ? Math.round(
        ((product.compare_at_price! - finalPrice) / product.compare_at_price!) *
          100
      )
    : 0;

  function handleAddToCart() {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      nameAr: product.name_ar,
      price: finalPrice,
      image: images[0]?.url || null,
      variantId: selectedVariant?.id || null,
      variantLabel: selectedVariant
        ? `${selectedVariant.name}: ${selectedVariant.value}`
        : null,
      quantity,
    });
    toast.success(`${title} — ${t("addedToCart")}`);
    setDrawerOpen(true);
  }

  function handleBuyDirectly() {
    if (isOutOfStock) return;
    addItem({
      productId: product.id,
      name: product.name,
      nameAr: product.name_ar,
      price: finalPrice,
      image: images[0]?.url || null,
      variantId: selectedVariant?.id || null,
      variantLabel: selectedVariant
        ? `${selectedVariant.name}: ${selectedVariant.value}`
        : null,
      quantity,
    });
    router.push(`/${store.slug}/checkout`);
  }

  async function handleShare() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // ignore
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success(tCommon("linkCopied"));
  }

  return (
    <div
      style={
        {
          "--store-brand": accentColor,
          background: universe.pageBg,
          color: typo.titleColor,
          fontFamily: typo.fontFamily,
          fontWeight: typo.bodyFontWeight,
        } as React.CSSProperties
      }
      className="relative min-h-screen pb-24 md:pb-16"
    >
      {/* Subtle architectural background texture matching the boutique */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 opacity-75 ${patternClass}`}
      />

      <div className="relative z-10">
        {/* Frosted Sticky Store Bar */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-2xl"
          style={{
            backgroundColor: isDark
              ? "rgba(10, 8, 7, 0.84)"
              : "rgba(255, 255, 255, 0.88)",
            borderColor: universe.cardBorder,
          }}
        >
          <div className="mx-auto flex h-12.5 max-w-5xl items-center justify-between px-3 sm:h-15 sm:px-6">
            <Link
              href={`/${store.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-extrabold transition-colors sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm"
              style={{
                borderColor: universe.cardBorder,
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.06)"
                  : "rgba(255,255,255,0.92)",
              }}
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4 rtl:rotate-180" />
              <span className="max-w-[130px] truncate font-serif sm:max-w-xs">
                {store.name}
              </span>
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: accentColor }}
              />
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <LanguageSwitcher compact />
              <button
                type="button"
                onClick={handleShare}
                aria-label="Partager"
                className="flex h-8 w-8 items-center justify-center rounded-full border cursor-pointer sm:h-9 sm:w-9"
                style={{
                  borderColor: universe.cardBorder,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(255,255,255,0.92)",
                }}
              >
                <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t("cartTitle")}
                className="relative flex h-8 w-8 items-center justify-center rounded-full shadow-xs cursor-pointer sm:h-9 sm:w-9"
                style={{
                  background: universe.buttonGradient,
                  color: universe.buttonText,
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                {itemCount > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-2.5 pt-3 sm:px-6 sm:pt-7">
          <div className="grid gap-3.5 sm:gap-5 md:grid-cols-12 md:gap-9">
            {/* Framed Editorial Gallery — Sleek & compact on mobile */}
            <div className="space-y-2 md:col-span-6">
              <div
                className={`rounded-[18px] border p-1.5 sm:rounded-[28px] sm:p-2.5 ${cardDepthClass}`}
                style={{
                  background: universe.cardBg,
                  borderColor: universe.cardBorder,
                }}
              >
                <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[13px] bg-black/10 sm:aspect-square sm:rounded-[20px]">
                  {images[activeImgIdx] ? (
                    <Image
                      src={images[activeImgIdx].url}
                      alt={title}
                      fill
                      priority
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 500px"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center opacity-30">
                      <ShoppingBag className="h-10 w-10 sm:h-12 sm:w-12" />
                    </div>
                  )}

                  {hasDiscount && (
                    <span
                      className="absolute start-2.5 top-2.5 rounded-full px-2 py-0.5 text-[10px] font-extrabold shadow-sm sm:start-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs"
                      style={{
                        background: universe.buttonGradient,
                        color: universe.buttonText,
                      }}
                    >
                      -{discountPct}%
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleFavorite(product.id)}
                    aria-label="Favori"
                    className="absolute end-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md transition-transform active:scale-90 cursor-pointer sm:end-3 sm:top-3 sm:h-9.5 sm:w-9.5"
                  >
                    <Heart
                      className={`h-4 w-4 sm:h-4.5 sm:w-4.5 ${
                        isFav ? "fill-rose-500 text-rose-500" : "text-white"
                      }`}
                    />
                  </button>

                  {images.length > 1 && (
                    <span className="absolute bottom-2.5 end-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md sm:bottom-3 sm:end-3 sm:px-2.5">
                      {activeImgIdx + 1} / {images.length}
                    </span>
                  )}
                </div>
              </div>

              {images.length > 1 && (
                <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5 sm:gap-2">
                  {images.map((img, i) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      className={`relative h-12.5 w-12.5 shrink-0 overflow-hidden rounded-xl border-2 p-0.5 transition-all cursor-pointer sm:h-17 sm:w-17 sm:rounded-2xl ${
                        i === activeImgIdx
                          ? "shadow-xs"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                      style={
                        i === activeImgIdx
                          ? { borderColor: accentColor }
                          : undefined
                      }
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-lg bg-black/10 sm:rounded-xl">
                        <Image
                          src={img.url}
                          alt={`${title} ${i + 1}`}
                          fill
                          className="object-cover"
                          sizes="68px"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details Column */}
            <div className="flex flex-col md:col-span-6">
              <div
                className={`rounded-[18px] border p-3.5 sm:rounded-[28px] sm:p-6 ${cardDepthClass}`}
                style={{
                  background: universe.cardBg,
                  borderColor: universe.cardBorder,
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  {product.category ? (
                    <span
                      className="inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold sm:px-3 sm:text-[11px]"
                      style={{
                        backgroundColor: `${accentColor}1E`,
                        color: accentColor,
                      }}
                    >
                      {locale === "ar" && product.category.name_ar
                        ? product.category.name_ar
                        : product.category.name}
                    </span>
                  ) : (
                    <span />
                  )}

                  {isOutOfStock ? (
                    <span className="inline-flex items-center rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-bold text-rose-500 sm:text-[11px]">
                      {t("outOfStock")}
                    </span>
                  ) : product.track_stock &&
                    product.stock != null &&
                    product.stock <= 5 ? (
                    <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold text-amber-500 sm:text-[11px]">
                      {t("onlyLeft", { count: product.stock })}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-500 sm:text-[11px]">
                      <Check className="h-3 w-3" />
                      {t("inStock")}
                    </span>
                  )}
                </div>

                <h1
                  className="mt-2 text-lg tracking-tight sm:mt-2.5 sm:text-2xl lg:text-3xl"
                  style={{
                    fontFamily: typo.fontFamily,
                    ...typo.headingStyleProps,
                    color: typo.titleColor,
                  }}
                >
                  {title}
                </h1>

                {/* Price + Quantity Stepper */}
                <div
                  className="mt-3 flex items-center justify-between gap-3 border-t pt-3 sm:mt-4 sm:pt-3.5"
                  style={{ borderColor: universe.cardBorder }}
                >
                  <div className="flex items-baseline gap-2">
                    <span
                      className="text-xl font-extrabold tracking-tight sm:text-3xl"
                      style={{ color: typo.priceColor }}
                    >
                      {formatPrice(finalPrice, locale)}
                    </span>
                    {hasDiscount && (
                      <span
                        className="text-xs font-medium line-through opacity-60 sm:text-sm"
                        style={{ color: typo.bodyTextColor }}
                      >
                        {formatPrice(product.compare_at_price!, locale)}
                      </span>
                    )}
                  </div>

                  <div
                    className="inline-flex items-center gap-1 rounded-full border p-0.5 sm:gap-1.5 sm:p-1"
                    style={{
                      borderColor: universe.cardBorder,
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.05)"
                        : "rgba(15,23,42,0.03)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer sm:h-8 sm:w-8"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.08)"
                          : "#FFFFFF",
                      }}
                    >
                      <Minus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-extrabold sm:w-7 sm:text-sm">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                      className="flex h-7 w-7 items-center justify-center rounded-full transition-colors cursor-pointer sm:h-8 sm:w-8"
                      style={{
                        backgroundColor: isDark
                          ? "rgba(255,255,255,0.08)"
                          : "#FFFFFF",
                      }}
                    >
                      <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Variants */}
                {product.variants && product.variants.length > 0 && (
                  <div
                    className="mt-3 border-t pt-3 sm:mt-4 sm:pt-3.5"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <p className="mb-2 text-[11px] font-extrabold sm:text-xs">
                      {product.variants[0].name} ({t("variants")})
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                      {product.variants.map((variant) => {
                        const selected = selectedVariant?.id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() => setSelectedVariant(variant)}
                            className="rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all sm:px-4 sm:py-2.5 sm:text-sm cursor-pointer"
                            style={
                              selected
                                ? {
                                    background: universe.buttonGradient,
                                    color: universe.buttonText,
                                    borderColor: "transparent",
                                  }
                                : {
                                    borderColor: universe.cardBorder,
                                    backgroundColor: isDark
                                      ? "rgba(255,255,255,0.04)"
                                      : "rgba(15,23,42,0.025)",
                                  }
                            }
                          >
                            {variant.value}
                            {Number(variant.price_adjustment) > 0 && (
                              <span className="ms-1 text-[10px] opacity-85">
                                (+
                                {formatPrice(
                                  Number(variant.price_adjustment),
                                  locale
                                )}
                                )
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Desktop CTA Block */}
              <div className="mt-5 hidden md:flex md:flex-col md:gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleBuyDirectly}
                    className="group relative flex h-13.5 flex-1 items-center justify-between overflow-hidden rounded-2xl px-6 shadow-xl transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
                    style={{
                      background: universe.buttonGradient,
                      color: universe.buttonText,
                      boxShadow: `0 14px 30px -8px ${accentColor}66`,
                    }}
                  >
                    <span className="flex items-center gap-2.5 text-sm font-extrabold tracking-tight lg:text-base">
                      <MessageCircle className="h-5 w-5" />
                      <span>{t("buyNow")}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/15 px-3 py-1.5 text-sm font-extrabold">
                      <span>{formatPrice(finalPrice * quantity, locale)}</span>
                      <span className="rtl:rotate-180">→</span>
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleAddToCart}
                    className="flex h-13.5 shrink-0 items-center justify-center gap-2 rounded-2xl border px-5 text-sm font-extrabold transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer"
                    style={{
                      borderColor: accentColor,
                      color: accentColor,
                      background: universe.cardBg,
                    }}
                  >
                    <ShoppingBag className="h-4.5 w-4.5" />
                    <span>{t("addToCart")}</span>
                  </button>
                </div>
              </div>

              {/* Minimalist Compact Smartphone Reassurance Bento */}
              <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:mt-4 sm:gap-2.5">
                <div
                  className={`flex items-center gap-2 rounded-[13px] border px-2.5 py-2 text-[10.5px] font-extrabold sm:rounded-2xl sm:p-3 sm:text-xs ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-7.5 sm:w-7.5"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <span className="truncate">{t("codBadge")}</span>
                </div>
                <div
                  className={`flex items-center gap-2 rounded-[13px] border px-2.5 py-2 text-[10.5px] font-extrabold sm:rounded-2xl sm:p-3 sm:text-xs ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg sm:h-7.5 sm:w-7.5"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <Truck className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block truncate leading-tight">
                      {t("fastDelivery")}
                    </span>
                    <span
                      className="block truncate text-[9px] font-semibold sm:text-[10px]"
                      style={{ color: universe.textMuted }}
                    >
                      {formatPrice(store.default_delivery_fee, locale)}
                    </span>
                  </div>
                </div>
              </div>

              {description && (
                <div
                  className={`mt-2.5 rounded-[14px] border p-3 sm:mt-4 sm:rounded-2xl sm:p-5 ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <h2
                    className="text-[9.5px] font-extrabold uppercase tracking-wider sm:text-xs"
                    style={{ color: universe.textMuted }}
                  >
                    {t("description")}
                  </h2>
                  <p
                    className="mt-1 whitespace-pre-line text-[11.5px] leading-relaxed sm:mt-2 sm:text-sm"
                    style={{ color: universe.textMuted }}
                  >
                    {description}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Related Products — Compact Aligned Minimalist Cards on Mobile */}
          {related.length > 0 && (
            <section className="mt-6 sm:mt-10">
              <h2 className="mb-2 font-serif text-base font-bold sm:mb-3 sm:text-xl">
                {t("relatedProducts")}
              </h2>
              <div className="grid grid-cols-2 items-stretch gap-1.5 sm:grid-cols-4 sm:gap-4">
                {related.map((item) => {
                  const rTitle =
                    locale === "ar" && item.name_ar ? item.name_ar : item.name;
                  return (
                    <Link
                      key={item.id}
                      href={`/${store.slug}/p/${item.id}`}
                      className={`group flex h-full flex-col justify-between rounded-[15px] border p-1.5 transition-all active:scale-[0.985] sm:rounded-[20px] sm:p-2 sm:hover:-translate-y-1 ${cardDepthClass}`}
                      style={{
                        background: universe.cardBg,
                        borderColor: universe.cardBorder,
                      }}
                    >
                      <div className="relative aspect-square w-full overflow-hidden rounded-[11px] bg-black/10 sm:rounded-[14px]">
                        {item.images?.[0]?.url && (
                          <Image
                            src={item.images[0].url}
                            alt={rTitle}
                            fill
                            loading="lazy"
                            className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                            sizes="(max-width: 640px) 46vw, 24vw"
                          />
                        )}
                      </div>
                      <div className="px-0.5 pt-1.5 pb-0.5 sm:px-1 sm:pt-2">
                        <p className="truncate font-serif text-[11.5px] font-bold sm:text-[13.5px]">
                          {rTitle}
                        </p>
                        <p
                          className="mt-0.5 text-[11.5px] font-extrabold tracking-tight sm:mt-1 sm:text-[15px]"
                          style={{ color: accentColor }}
                        >
                          {formatPrice(item.price, locale)}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* FLOATING MOBILE PURCHASE DOCK */}
      <div
        className="fixed inset-x-2.5 bottom-2 z-30 rounded-2xl border p-1.5 backdrop-blur-2xl md:hidden"
        style={{
          backgroundColor: isDark
            ? "rgba(14, 11, 8, 0.92)"
            : "rgba(255, 255, 255, 0.92)",
          borderColor: universe.cardBorder,
          boxShadow: "0 16px 36px -8px rgba(0, 0, 0, 0.25)",
        }}
      >
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            aria-label={t("addToCart")}
            className="flex h-10.5 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform active:scale-95 disabled:opacity-40 cursor-pointer"
            style={{
              borderColor: universe.cardBorder,
              color: accentColor,
              backgroundColor: isDark
                ? "rgba(255,255,255,0.06)"
                : "rgba(255,255,255,0.95)",
            }}
          >
            <ShoppingBag className="h-4.5 w-4.5" />
          </button>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleBuyDirectly}
            className="flex h-10.5 flex-1 items-center justify-between rounded-xl px-3.5 shadow-lg transition-transform active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            style={{
              background: universe.buttonGradient,
              color: universe.buttonText,
              boxShadow: `0 10px 24px -6px ${accentColor}66`,
            }}
          >
            <span className="flex items-center gap-1.5 text-xs font-extrabold">
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>{isOutOfStock ? t("outOfStock") : t("checkoutBtn")}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-black/15 px-2 py-0.5 text-[11px] font-extrabold">
              <span>{formatPrice(finalPrice * quantity, locale)}</span>
              <span className="rtl:rotate-180">→</span>
            </span>
          </button>
        </div>
      </div>

      <CartDrawer store={store} />
    </div>
  );
}
