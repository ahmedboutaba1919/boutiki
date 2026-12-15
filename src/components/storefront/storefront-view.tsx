"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  Search,
  ShoppingBag,
  Heart,
  SlidersHorizontal,
  Share2,
  MessageCircle,
  Instagram,
  Facebook,
  BadgeCheck,
  Home,
  LayoutGrid,
  Store as StoreIcon,
  ChevronRight,
  ChevronLeft,
  Truck,
  ShieldCheck,
  Headphones,
  Gem,
  Sparkles,
  Gift,
  Star,
  Check,
  Sun,
  Moon,
  X,
  ShoppingCart,
  Copy,
  MapPin,
  Phone,
  Clock,
  Mail,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { useCart } from "./cart-context";
import { CartDrawer } from "./cart-drawer";
import { RenderCategoryIcon } from "@/components/dashboard/categories-manager";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  getStoreDesignStyle,
  getStorePatternClass,
  getStoreUniverse,
  PRODUCT_BADGE_PRESETS,
  resolveStoreCustomization,
  resolveStoreTypography,
  STORE_UNIVERSE_PRESETS,
} from "@/lib/constants";
import { formatPrice, getInitials, normalizeTunisianPhone } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Category, Product, Store } from "@/types/database";

interface StorefrontViewProps {
  store: Store;
  categories: Category[];
  products: Product[];
}

const REVIEWS_COUNTS = [120, 98, 85, 210, 64, 142, 76, 115];
const RATINGS_LIST = ["4.9", "4.8", "4.8", "4.9", "4.7", "4.9", "4.8", "5.0"];

function TrustPillarIcon({ name }: { name: string }) {
  switch (name) {
    case "truck":
      return <Truck className="h-3.5 w-3.5 sm:h-5 sm:w-5" />;
    case "shield":
      return <ShieldCheck className="h-3.5 w-3.5 sm:h-5 sm:w-5" />;
    case "headphones":
      return <Headphones className="h-3.5 w-3.5 sm:h-5 sm:w-5" />;
    default:
      return <Gem className="h-3.5 w-3.5 sm:h-5 sm:w-5" />;
  }
}

export function StorefrontView({
  store,
  categories,
  products,
}: StorefrontViewProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const t = useTranslations("storefront");
  const tCommon = useTranslations("common");

  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const {
    items,
    addItem,
    favorites,
    toggleFavorite,
    itemCount,
    subtotal,
    setDrawerOpen,
  } = useCart();

  // Resolve customization merged with universe defaults
  const custom = useMemo(() => resolveStoreCustomization(store), [store]);

  // Resolve the architectural storefront Design Style (6 templates matched to categories)
  const designStyle = useMemo(
    () => getStoreDesignStyle(custom.design_style, store.theme_universe),
    [custom.design_style, store.theme_universe]
  );

  // Resolve the store's luxury universe & allow customer light/dark ambiance toggle
  const baseUniverse = useMemo(
    () =>
      getStoreUniverse(store.theme_universe, store.name, store.primary_color),
    [store.theme_universe, store.name, store.primary_color]
  );

  const [overrideAmbiance, setOverrideAmbiance] = useState(false);
  const universe = useMemo(() => {
    if (!overrideAmbiance) return baseUniverse;
    if (baseUniverse.mode === "dark") {
      return {
        ...baseUniverse,
        mode: "light" as const,
        pageBg:
          "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(216, 179, 92, 0.16) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 88% 24%, rgba(226, 214, 194, 0.28) 0%, transparent 64%), linear-gradient(180deg, #FDFBF8 0%, #F6F1E9 52%, #EFE8DC 100%)",
        heroBg:
          "radial-gradient(ellipse 58% 70% at 76% 42%, rgba(216, 179, 92, 0.22) 0%, rgba(235, 224, 206, 0.24) 48%, transparent 74%), linear-gradient(135deg, #FAF7F1 0%, #F0E8DA 52%, #E8DCC8 100%)",
        cardBg:
          "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(252, 250, 246, 0.99) 100%)",
        cardBorder: "rgba(168, 128, 60, 0.18)",
        textPrimary: "#191511",
        textMuted: "#6F6458",
      };
    }
    return {
      ...STORE_UNIVERSE_PRESETS[0],
      buttonGradient: baseUniverse.buttonGradient,
      buttonText: baseUniverse.buttonText,
    };
  }, [baseUniverse, overrideAmbiance]);

  const isDark = universe.mode === "dark";
  const accentColor = store.primary_color || universe.defaultAccent;
  const hasBannerPhoto = Boolean(store.banner_url);
  const heroUsesDarkCanvas = isDark || hasBannerPhoto;
  const typo = useMemo(
    () =>
      resolveStoreTypography(custom, isAr, {
        titleColor: universe.textPrimary,
        heroTitleColor: heroUsesDarkCanvas ? "#FFFFFF" : universe.textPrimary,
        accentColor,
        bodyColor: universe.textMuted,
        heroBodyColor: heroUsesDarkCanvas
          ? "rgba(255, 255, 255, 0.78)"
          : universe.textMuted,
        priceColor: universe.textPrimary,
        buttonTextColor: universe.buttonText,
      }),
    [custom, isAr, universe, heroUsesDarkCanvas, accentColor]
  );
  const heroHeadingStyle: React.CSSProperties = {
    fontFamily: typo.fontFamily,
    ...typo.headingStyleProps,
    color: typo.heroTitleColor,
    fontSize: `clamp(${(1.5 * typo.headingScale).toFixed(2)}rem, ${(3.6 * typo.headingScale).toFixed(2)}vw, ${(3.55 * typo.headingScale).toFixed(2)}rem)`,
  };
  const sectionHeadingStyle: React.CSSProperties = {
    fontFamily: typo.fontFamily,
    ...typo.headingStyleProps,
    color: typo.titleColor,
    fontSize: `clamp(${(1.05 * typo.headingScale).toFixed(2)}rem, ${(2.2 * typo.headingScale).toFixed(2)}vw, ${(1.85 * typo.headingScale).toFixed(2)}rem)`,
  };
  const bodySizeClass =
    custom.body_font_size === "sm"
      ? "text-[11px] sm:text-xs"
      : custom.body_font_size === "lg"
        ? "text-[13.5px] sm:text-[15.5px]"
        : "text-xs sm:text-sm";
  const patternClass = getStorePatternClass(universe.pattern || "silk", isDark);
  const heroPatternClass = getStorePatternClass(
    universe.pattern || "silk",
    heroUsesDarkCanvas
  );
  const cardDepthClass =
    designStyle.surfaceTreatment === "dashed"
      ? isDark
        ? "store-card-dashed-dark"
        : "store-card-dashed-light"
      : designStyle.surfaceTreatment === "glass"
        ? isDark
          ? "store-card-glass-dark"
          : "store-card-glass-light"
        : designStyle.surfaceTreatment === "gilded"
          ? `${isDark ? "store-card-dark" : "store-card-light"} store-card-gilded`
          : designStyle.surfaceTreatment === "bordered"
            ? isDark
              ? "store-card-bordered-dark"
              : "store-card-bordered-light"
            : isDark
              ? "store-card-dark"
              : "store-card-light";

  const productCardSurfaceBg =
    designStyle.surfaceTreatment === "glass"
      ? isDark
        ? "linear-gradient(160deg, rgba(255, 255, 255, 0.09) 0%, rgba(255, 255, 255, 0.03) 100%)"
        : "linear-gradient(160deg, rgba(255, 255, 255, 0.80) 0%, rgba(255, 255, 255, 0.62) 100%)"
      : universe.cardBg;

  const productCardBorderColor =
    designStyle.surfaceTreatment === "gilded"
      ? `${accentColor}58`
      : universe.cardBorder;

  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedVirtualCat, setSelectedVirtualCat] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"newest" | "price_asc" | "price_desc">(
    "newest"
  );
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [quickVariantProduct, setQuickVariantProduct] =
    useState<Product | null>(null);

  const cartQtyByProduct = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of items) {
      map.set(item.productId, (map.get(item.productId) || 0) + item.quantity);
    }
    return map;
  }, [items]);

  // Prioritize vendor-featured products in the Hero showcase
  const heroProducts = useMemo(() => {
    const featured = products.filter((p) => p.is_featured);
    if (featured.length > 0) return featured.slice(0, 6);
    const withImg = products.filter((p) => p.images && p.images.length > 0);
    return withImg.length > 0 ? withImg.slice(0, 5) : products.slice(0, 5);
  }, [products]);

  const currentHeroProduct =
    heroProducts[heroSlideIdx % Math.max(1, heroProducts.length)] || null;

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (showFavoritesOnly) {
      list = list.filter((p) => favorites.includes(p.id));
    }

    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category_id === selectedCategory);
    } else if (selectedVirtualCat !== "all" && categories.length === 0) {
      const q = selectedVirtualCat.toLowerCase();
      const matched = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
      if (matched.length > 0) list = matched;
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.name_ar && p.name_ar.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q))
      );
    }

    if (sortBy === "price_asc") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price_desc") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [
    products,
    categories.length,
    selectedCategory,
    selectedVirtualCat,
    search,
    sortBy,
    showFavoritesOnly,
    favorites,
  ]);

  function handleQuickAdd(e: React.MouseEvent, product: Product) {
    e.preventDefault();
    e.stopPropagation();

    if (product.variants && product.variants.length > 1) {
      setQuickVariantProduct(product);
      return;
    }

    const defaultVariant = product.variants?.[0];
    const price =
      Number(product.price) + Number(defaultVariant?.price_adjustment || 0);

    addItem({
      productId: product.id,
      name: product.name,
      nameAr: product.name_ar,
      price,
      image: product.images?.[0]?.url || null,
      variantId: defaultVariant?.id || null,
      variantLabel: defaultVariant
        ? `${defaultVariant.name}: ${defaultVariant.value}`
        : null,
      quantity: 1,
    });

    toast.success(
      `${isAr && product.name_ar ? product.name_ar : product.name} — ${t("addedToCart")}`
    );
  }

  async function handleShareStore() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: store.name, url });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(url);
    toast.success(tCommon("linkCopied"));
  }

  function scrollToCatalog() {
    const el = document.getElementById("store-catalog-section");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  function scrollToSection(id: string) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }

  const storeDescription =
    isAr && store.description_ar ? store.description_ar : store.description;

  const waUrl = `https://wa.me/${normalizeTunisianPhone(
    store.whatsapp_number || "21698123456"
  )}`;

  const desktopGridColsClass =
    custom.grid_columns_desktop === 3
      ? "md:grid-cols-3 lg:grid-cols-3"
      : custom.grid_columns_desktop === 4
        ? "md:grid-cols-3 lg:grid-cols-4"
        : "md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5";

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
      className="relative min-h-screen w-full max-w-[100vw] overflow-x-hidden pb-28 transition-colors duration-300 md:pb-16"
    >
      {/* Subtle full-page architectural silk / atelier texture overlay */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 opacity-75 ${patternClass}`}
      />

      <div className="relative z-10">
        {/* 1. TOP ANNOUNCEMENT BAR */}
        {custom.show_announcement && (
          <div
            className="relative border-b text-[10px] font-medium sm:text-xs"
            style={{
              backgroundColor: isDark ? "rgba(7, 6, 5, 0.92)" : "#111322",
              borderColor: universe.cardBorder,
              color: "#EFE8DC",
            }}
          >
            <div className="mx-auto flex h-7 max-w-7xl items-center justify-between px-3 sm:h-9 sm:px-6">
              <div className="flex min-w-0 items-center gap-1.5 sm:gap-3">
                <span className="inline-flex min-w-0 items-center gap-1">
                  <Gift
                    className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
                    style={{ color: accentColor }}
                  />
                  <span className="truncate">
                    {isAr
                      ? custom.announcement_text_ar
                      : custom.announcement_text_fr}
                  </span>
                </span>
                <span className="hidden opacity-35 sm:inline">|</span>
                <span className="hidden sm:inline">{t("codBadge")}</span>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <ShieldCheck
                  className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5"
                  style={{ color: accentColor }}
                />
                <span>
                  {isAr
                    ? custom.announcement_right_ar
                    : custom.announcement_right_fr}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2. EXECUTIVE GLASS BOUTIQUE NAVBAR (Desktop + Mobile) */}
        <header
          className="sticky top-0 z-30 border-b backdrop-blur-2xl transition-all duration-300"
          style={{
            backgroundColor: isDark
              ? "rgba(10, 9, 8, 0.86)"
              : "rgba(255, 255, 255, 0.88)",
            borderColor: universe.cardBorder,
            boxShadow: isDark
              ? "0 10px 30px -16px rgba(0,0,0,0.65)"
              : "0 10px 28px -18px rgba(15,23,42,0.14)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px"
            style={{
              background: `linear-gradient(90deg, transparent 0%, ${accentColor}55 50%, transparent 100%)`,
            }}
          />
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-2 px-3 sm:h-17 sm:gap-4 sm:px-6">
            {/* Left: Brand Emblem + Store Name & Tagline */}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group flex min-w-0 flex-1 items-center gap-2.5 text-start cursor-pointer sm:flex-none sm:gap-3"
            >
              {store.logo_url ? (
                <div
                  className="relative h-9 w-9 shrink-0 overflow-hidden rounded-2xl border-[1.5px] shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11"
                  style={{ borderColor: accentColor }}
                >
                  <Image
                    src={store.logo_url}
                    alt={store.name}
                    fill
                    className="object-cover"
                    sizes="44px"
                  />
                </div>
              ) : (
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border-[1.5px] text-xs font-extrabold shadow-xs transition-transform duration-300 group-hover:scale-105 sm:h-11 sm:w-11 sm:text-sm"
                  style={{
                    borderColor: accentColor,
                    background: isDark
                      ? "rgba(216, 179, 92, 0.14)"
                      : universe.buttonGradient,
                    color: isDark ? accentColor : typo.buttonTextColor,
                  }}
                >
                  {getInitials(store.name)}
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span
                    className={`truncate text-[14.5px] leading-tight sm:text-lg ${designStyle.brandFontClass}`}
                    style={{
                      fontFamily: typo.fontFamily,
                      ...typo.headingStyleProps,
                      color: typo.titleColor,
                    }}
                  >
                    {store.name}
                  </span>
                  <BadgeCheck
                    className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4"
                    style={{ color: typo.accentTextColor }}
                  />
                </div>
                <p
                  className="truncate text-[10px] font-medium leading-tight opacity-85 sm:max-w-[200px] sm:text-[11px]"
                  style={{ color: typo.bodyTextColor }}
                >
                  {storeDescription ||
                    (isAr
                      ? universe.spotlightSubAr
                      : "L'élégance en chaque détail")}
                </p>
              </div>
            </button>

            {/* Center: Floating Glass Navigation Pill Dock (Desktop) */}
            <nav
              className="hidden items-center gap-1 rounded-full border p-1 backdrop-blur-md lg:flex"
              style={{
                borderColor: universe.cardBorder,
                backgroundColor: isDark
                  ? "rgba(255,255,255,0.04)"
                  : "rgba(15,23,42,0.03)",
              }}
            >
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-xs transition-all hover:brightness-110 cursor-pointer"
                style={{
                  background: universe.buttonGradient,
                  color: typo.buttonTextColor,
                }}
              >
                <Home className="h-3.5 w-3.5" />
                <span>{t("navHome")}</span>
              </button>

              <button
                type="button"
                onClick={scrollToCatalog}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ color: typo.titleColor }}
              >
                {isAr ? "المنتجات" : "Collection"}
              </button>

              {custom.show_testimonials && (
                <button
                  type="button"
                  onClick={() => scrollToSection("store-testimonials-section")}
                  className="inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  style={{ color: typo.titleColor }}
                >
                  <span>{isAr ? "آراء الحرفاء" : "Avis"}</span>
                  <span
                    className="text-[10px] font-extrabold"
                    style={{ color: typo.accentTextColor }}
                  >
                    4.9★
                  </span>
                </button>
              )}

              {custom.show_faq && (
                <button
                  type="button"
                  onClick={() => scrollToSection("store-faq-section")}
                  className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                  style={{ color: typo.titleColor }}
                >
                  {isAr ? "الأسئلة" : "FAQ"}
                </button>
              )}

              <button
                type="button"
                onClick={() => setInfoSheetOpen(true)}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all hover:bg-black/5 dark:hover:bg-white/10 cursor-pointer"
                style={{ color: typo.titleColor }}
              >
                {isAr ? "تواصل معنا" : "Contact"}
              </button>
            </nav>

            {/* Right: Clean Actions Cluster (No redundant icons!) */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {/* Compact Search Trigger (Pill on xl desktop, sleek circle on mobile/tablet) */}
              <button
                type="button"
                onClick={() => setSearchOpen((v) => !v)}
                aria-label={tCommon("search")}
                className="flex h-8.5 w-8.5 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 sm:h-9.5 sm:w-9.5 xl:w-auto xl:gap-2 xl:px-3.5 cursor-pointer"
                style={{
                  borderColor: searchOpen ? accentColor : universe.cardBorder,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(15,23,42,0.035)",
                  color: typo.titleColor,
                }}
              >
                <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden text-[11px] font-semibold opacity-70 xl:inline">
                  {tCommon("search")}...
                </span>
              </button>

              {/* Favorites Button (Desktop/Tablet — on Mobile it's in the sleek bottom dock so top bar stays airy!) */}
              <button
                type="button"
                onClick={() => {
                  setShowFavoritesOnly((v) => !v);
                  scrollToCatalog();
                }}
                aria-label="Favoris"
                className="relative hidden h-9.5 w-9.5 items-center justify-center rounded-full border transition-all hover:scale-105 active:scale-95 sm:flex cursor-pointer"
                style={{
                  borderColor: showFavoritesOnly
                    ? "#F43F5E"
                    : universe.cardBorder,
                  backgroundColor: isDark
                    ? "rgba(255,255,255,0.06)"
                    : "rgba(15,23,42,0.035)",
                }}
              >
                <Heart
                  className={`h-4 w-4 ${
                    showFavoritesOnly ? "fill-rose-500 text-rose-500" : ""
                  }`}
                />
                {favorites.length > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white shadow-xs">
                    {favorites.length}
                  </span>
                )}
              </button>

              <LanguageSwitcher compact />

              {/* Mobile Compact Cart Icon (hidden on sm+ where the full Cart Pill appears — zero duplicates!) */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                aria-label={t("navCart")}
                className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full shadow-xs transition-transform active:scale-95 sm:hidden cursor-pointer"
                style={{
                  background: universe.buttonGradient,
                  color: typo.buttonTextColor,
                }}
              >
                <ShoppingBag className="h-4 w-4" />
                {itemCount > 0 && (
                  <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white ring-2 ring-white">
                    {itemCount}
                  </span>
                )}
              </button>

              {/* Desktop / Tablet Primary Cart Capsule */}
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="hidden h-9.5 items-center gap-2 rounded-full px-4 text-xs font-extrabold shadow-md transition-all hover:scale-[1.03] hover:brightness-110 active:scale-95 sm:inline-flex cursor-pointer"
                style={{
                  background: universe.buttonGradient,
                  color: typo.buttonTextColor,
                  boxShadow: `0 8px 20px -8px ${accentColor}66`,
                }}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>
                  {itemCount > 0
                    ? `${formatPrice(subtotal, locale)}`
                    : t("navCart")}
                </span>
                {itemCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-black/20 px-1.5 text-[10px] font-black">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Expandable Frosted Search Drawer */}
          {searchOpen && (
            <div
              className="border-t px-3 py-2.5 backdrop-blur-xl sm:px-6"
              style={{
                borderColor: universe.cardBorder,
                backgroundColor: isDark
                  ? "rgba(12,10,9,0.72)"
                  : "rgba(248,250,252,0.88)",
              }}
            >
              <div className="mx-auto flex max-w-2xl items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute inset-y-0 start-3.5 my-auto h-4 w-4 opacity-50" />
                  <Input
                    autoFocus
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder={t("searchPlaceholder")}
                    className="h-10 rounded-full border ps-10 pe-20 text-xs shadow-2xs sm:text-sm"
                    style={{
                      borderColor: universe.cardBorder,
                      backgroundColor: isDark
                        ? "rgba(255,255,255,0.08)"
                        : "#FFFFFF",
                      color: universe.textPrimary,
                    }}
                  />
                  {search && (
                    <div className="absolute inset-y-0 end-2.5 my-auto flex items-center gap-1.5">
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: `${accentColor}1E`,
                          color: typo.accentTextColor,
                        }}
                      >
                        {filteredProducts.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSearch("")}
                        className="opacity-60 hover:opacity-100 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="rounded-full border px-3 py-1.5 text-xs font-bold opacity-80 hover:opacity-100 cursor-pointer"
                  style={{ borderColor: universe.cardBorder }}
                >
                  {tCommon("cancel")}
                </button>
              </div>
            </div>
          )}
        </header>

        {/* 3. REFINED EDITORIAL LUXURY HERO SHOWCASE BANNER */}
        {custom.show_hero && (
          <section
            className={`relative overflow-hidden border-b ${
              custom.hero_layout === "compact"
                ? "pt-4 pb-10 sm:pt-9 sm:pb-16"
                : "pt-5 pb-11 sm:pt-14 sm:pb-24"
            }`}
            style={{
              background: universe.heroBg,
              borderColor: universe.cardBorder,
              color: heroUsesDarkCanvas ? "#FAF7F2" : universe.textPrimary,
            }}
          >
            {/* Subtle architectural texture inside hero */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 opacity-80 ${heroPatternClass}`}
            />

            {/* Background Banner Image (when vendor uploaded a custom banner) */}
            {store.banner_url && (
              <div className="pointer-events-none absolute inset-0">
                <Image
                  src={store.banner_url}
                  alt={store.name}
                  fill
                  priority
                  className="object-cover opacity-40"
                  sizes="100vw"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/88 via-black/68 to-black/48" />
              </div>
            )}

            {/* Layered Silk Ambient Studio Lighting */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -start-28 -top-28 h-96 w-96 rounded-full opacity-20 blur-[90px]"
              style={{ backgroundColor: accentColor }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute end-1/4 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full opacity-20 blur-[85px]"
              style={{ backgroundColor: accentColor }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px"
              style={{
                background: `linear-gradient(90deg, transparent 0%, ${accentColor}55 50%, transparent 100%)`,
              }}
            />

            {/* Left / Right Hero Carousel Arrows on Desktop */}
            {heroProducts.length > 1 && custom.hero_layout === "split" && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setHeroSlideIdx(
                      (i) => (i - 1 + heroProducts.length) % heroProducts.length
                    )
                  }
                  aria-label="Précédent"
                  className={`absolute start-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition-all lg:flex cursor-pointer ${
                    heroUsesDarkCanvas
                      ? "border-white/20 bg-black/35 text-white/85 hover:border-white/50 hover:text-white"
                      : "border-black/10 bg-white/80 text-slate-800 shadow-sm hover:bg-white"
                  }`}
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setHeroSlideIdx((i) => (i + 1) % heroProducts.length)
                  }
                  aria-label="Suivant"
                  className={`absolute end-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border backdrop-blur-md transition-all lg:flex cursor-pointer ${
                    heroUsesDarkCanvas
                      ? "border-white/20 bg-black/35 text-white/85 hover:border-white/50 hover:text-white"
                      : "border-black/10 bg-white/80 text-slate-800 shadow-sm hover:bg-white"
                  }`}
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div
              className={`relative z-10 mx-auto max-w-6xl px-3.5 sm:px-6 ${
                custom.hero_layout === "centered"
                  ? "flex flex-col items-center text-center"
                  : "grid items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12"
              }`}
            >
              {/* Left Hero Editorial Copy */}
              <div
                className={`flex flex-col ${
                  custom.hero_layout === "centered"
                    ? "mx-auto max-w-2xl items-center"
                    : custom.hero_layout === "compact"
                      ? "items-start lg:col-span-12"
                      : "items-start lg:col-span-7"
                }`}
              >
                <div className="flex items-center gap-2 sm:gap-3">
                  <span
                    className="h-[1px] w-6 sm:w-12"
                    style={{ backgroundColor: typo.accentTextColor }}
                  />
                  <span
                    className="text-[10px] font-bold uppercase tracking-[0.22em] sm:text-xs sm:tracking-[0.28em]"
                    style={{ color: typo.accentTextColor }}
                  >
                    {isAr ? custom.hero_badge_ar : custom.hero_badge_fr}
                  </span>
                  <span
                    className="h-[1px] w-6 sm:w-12"
                    style={{ backgroundColor: typo.accentTextColor }}
                  />
                </div>

                <h1
                  className={`mt-2 leading-[1.12] sm:mt-3.5 ${designStyle.heroTitleClass}`}
                  style={heroHeadingStyle}
                >
                  <span className="block">
                    {isAr ? custom.hero_title_ar : custom.hero_title_fr}
                  </span>
                  <span
                    className="mt-0.5 block sm:mt-1"
                    style={{
                      color: typo.accentTextColor,
                    }}
                  >
                    {isAr ? custom.hero_accent_ar : custom.hero_accent_fr}
                  </span>
                </h1>

                <p
                  className={`mt-2 line-clamp-2 max-w-lg leading-relaxed sm:mt-4 sm:line-clamp-none ${bodySizeClass}`}
                  style={{
                    color: typo.heroBodyColor,
                  }}
                >
                  {isAr ? custom.hero_subtitle_ar : custom.hero_subtitle_fr}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2 sm:mt-6 sm:gap-3">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className={`group inline-flex h-9.5 items-center gap-2 ps-4 pe-1.5 text-[11.5px] font-extrabold shadow-lg transition-all hover:scale-[1.02] active:scale-95 sm:h-12.5 sm:gap-3 sm:ps-6 sm:pe-2.5 sm:text-sm cursor-pointer ${designStyle.heroCtaClass}`}
                    style={{
                      background: universe.buttonGradient,
                      color: typo.buttonTextColor,
                      boxShadow: `0 12px 26px -8px ${accentColor}66`,
                    }}
                  >
                    <span>
                      {isAr ? custom.hero_cta_ar : custom.hero_cta_fr}
                    </span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-black/80 text-white transition-transform group-hover:translate-x-0.5 sm:h-7 sm:w-7 rtl:rotate-180">
                      <ChevronRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShareStore}
                    className={`inline-flex h-9.5 items-center gap-1.5 border px-3 text-[11px] font-bold backdrop-blur-md transition-colors sm:h-12.5 sm:gap-2 sm:px-4 sm:text-xs cursor-pointer ${designStyle.heroCtaClass} ${
                      heroUsesDarkCanvas
                        ? "border-white/20 bg-white/10 text-white hover:bg-white/18"
                        : "border-black/12 bg-white/75 text-slate-800 hover:bg-white"
                    }`}
                  >
                    <Share2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    <span>{t("shareStore")}</span>
                  </button>
                </div>
              </div>

              {/* Right Hero Featured Pedestal & Halo Ring Showcase (Styled per Design Style) */}
              {custom.hero_layout === "split" && (
                <div className="relative mx-auto flex w-full max-w-[230px] items-center justify-center sm:max-w-[355px] lg:col-span-5">
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-2 sm:inset-3 ${designStyle.heroRingClass}`}
                    style={{
                      borderColor: accentColor,
                      boxShadow: `0 0 50px ${accentColor}38`,
                    }}
                  />

                  {currentHeroProduct ? (
                    <Link
                      href={`/${store.slug}/p/${currentHeroProduct.id}`}
                      className={`group relative z-10 flex w-full flex-col items-center border p-2 backdrop-blur-xl transition-transform duration-500 hover:-translate-y-1.5 sm:p-3.5 ${designStyle.heroFrameClass}`}
                      style={{
                        background: heroUsesDarkCanvas
                          ? "linear-gradient(165deg, rgba(22, 19, 17, 0.72) 0%, rgba(10, 9, 8, 0.84) 100%)"
                          : "linear-gradient(165deg, rgba(255, 255, 255, 0.94) 0%, rgba(250, 248, 244, 0.96) 100%)",
                        borderColor: universe.cardBorder,
                        boxShadow: heroUsesDarkCanvas
                          ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 24px 55px -16px rgba(0,0,0,0.72)"
                          : "inset 0 1px 0 rgba(255,255,255,0.95), 0 20px 45px -16px rgba(15,23,42,0.14)",
                      }}
                    >
                      <div
                        className={`relative aspect-[4/3.4] w-full overflow-hidden bg-black/10 sm:aspect-[4/3.6] ${designStyle.heroImgClass}`}
                      >
                        {currentHeroProduct.images?.[0]?.url ? (
                          <Image
                            src={currentHeroProduct.images[0].url}
                            alt={currentHeroProduct.name}
                            fill
                            priority
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                            sizes="(max-width: 640px) 230px, 340px"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center opacity-30">
                            <Sparkles className="h-9 w-9 sm:h-12 sm:w-12" />
                          </div>
                        )}
                        <span
                          className="absolute start-2 top-2 rounded-full px-2 py-0.5 text-[9px] font-extrabold shadow-sm sm:start-2.5 sm:top-2.5 sm:px-2.5 sm:text-[10px]"
                          style={{
                            background: universe.buttonGradient,
                            color: universe.buttonText,
                          }}
                        >
                          {currentHeroProduct.badge_text || universe.badgeText}
                        </span>
                      </div>

                      <div className="mt-2 flex w-full items-center justify-between gap-2 px-1 sm:mt-3">
                        <div className="min-w-0">
                          <p
                            className="truncate font-serif text-xs font-bold sm:text-base"
                            style={{
                              color: heroUsesDarkCanvas
                                ? "#FFFFFF"
                                : universe.textPrimary,
                            }}
                          >
                            {isAr && currentHeroProduct.name_ar
                              ? currentHeroProduct.name_ar
                              : currentHeroProduct.name}
                          </p>
                          <p
                            className="text-[11px] font-extrabold sm:text-sm"
                            style={{ color: accentColor }}
                          >
                            {formatPrice(currentHeroProduct.price, locale)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, currentHeroProduct)}
                          className="inline-flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-extrabold shadow-md transition-transform active:scale-95 sm:h-8.5 sm:px-3.5 sm:text-xs cursor-pointer"
                          style={{
                            background: universe.buttonGradient,
                            color: universe.buttonText,
                          }}
                        >
                          <ShoppingCart className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          <span>+</span>
                        </button>
                      </div>
                    </Link>
                  ) : (
                    <div
                      className="relative z-10 flex aspect-[4/3.5] w-full flex-col items-center justify-center rounded-[22px] border p-5 text-center backdrop-blur-xl sm:rounded-[28px] sm:p-6"
                      style={{
                        background: heroUsesDarkCanvas
                          ? "rgba(15, 13, 12, 0.55)"
                          : "rgba(255, 255, 255, 0.85)",
                        borderColor: universe.cardBorder,
                      }}
                    >
                      <Sparkles
                        className="h-8 w-8 sm:h-10 sm:w-10"
                        style={{ color: accentColor }}
                      />
                      <p
                        className="mt-2 font-serif text-base font-bold sm:mt-3 sm:text-lg"
                        style={{
                          color: heroUsesDarkCanvas
                            ? "#FFFFFF"
                            : universe.textPrimary,
                        }}
                      >
                        {store.name}
                      </p>
                      <p
                        className="mt-1 text-[11px] sm:text-xs"
                        style={{
                          color: heroUsesDarkCanvas
                            ? "rgba(255,255,255,0.72)"
                            : universe.textMuted,
                        }}
                      >
                        {isAr
                          ? custom.spotlight_sub_ar
                          : custom.spotlight_sub_fr}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 4. FLOATING 4-PILLAR REASSURANCE CAPSULE (Compact modern 2x2 micro-bento on mobile) */}
        {custom.show_trust_pillars && (
          <div className="relative z-20 mx-auto -mt-5 max-w-6xl px-2.5 sm:-mt-10 sm:px-6">
            <div
              className={`grid grid-cols-2 gap-1.5 border p-1.5 backdrop-blur-2xl sm:grid-cols-4 sm:gap-0 sm:px-6 sm:py-4 ${designStyle.trustCapsuleClass} ${cardDepthClass}`}
              style={{
                background: isDark
                  ? "linear-gradient(135deg, rgba(22, 18, 15, 0.94) 0%, rgba(12, 10, 8, 0.96) 100%)"
                  : "rgba(255, 255, 255, 0.96)",
                borderColor: universe.cardBorder,
              }}
            >
              {custom.trust_pillars.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className={`flex items-center gap-1.5 rounded-[12px] px-2 py-1.5 sm:justify-center sm:gap-2.5 sm:rounded-none sm:bg-transparent sm:px-3 sm:py-0 ${
                    idx > 0 ? "sm:border-s" : ""
                  }`}
                  style={{
                    borderColor: universe.cardBorder,
                    backgroundColor: isDark
                      ? "rgba(255,255,255,0.035)"
                      : "rgba(15,23,42,0.025)",
                  }}
                >
                  <div
                    className="flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg sm:h-9 sm:w-9 sm:rounded-xl"
                    style={{
                      backgroundColor: `${accentColor}1C`,
                      color: accentColor,
                    }}
                  >
                    <TrustPillarIcon name={item.icon} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-[10px] font-extrabold leading-tight sm:text-[13px]">
                      {isAr && item.title_ar ? item.title_ar : item.title_fr}
                    </p>
                    <p
                      className="truncate text-[8.5px] leading-tight sm:text-[11px]"
                      style={{ color: universe.textMuted }}
                    >
                      {isAr && item.sub_ar ? item.sub_ar : item.sub_fr}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4B. FLASH SALE / SPECIAL PROMO BANNER (Compact & sleek on mobile) */}
        {custom.show_flash_sale && (
          <div className="mx-auto mt-3 max-w-7xl px-2.5 sm:mt-7 sm:px-6">
            <div
              className={`relative flex flex-row items-center justify-between gap-2 overflow-hidden rounded-[15px] border p-2.5 backdrop-blur-xl sm:rounded-2xl sm:p-4 sm:px-6 ${cardDepthClass}`}
              style={{
                background: isDark
                  ? "linear-gradient(135deg, rgba(225, 29, 72, 0.16) 0%, rgba(216, 179, 92, 0.14) 100%)"
                  : "linear-gradient(135deg, rgba(255, 241, 242, 0.92) 0%, rgba(254, 243, 199, 0.72) 100%)",
                borderColor: accentColor,
              }}
            >
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <span
                  className="flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-xl text-[10px] font-extrabold shadow-sm sm:h-11 sm:w-11 sm:rounded-2xl sm:text-xs"
                  style={{
                    background: universe.buttonGradient,
                    color: universe.buttonText,
                  }}
                >
                  {custom.flash_discount_label || "-20%"}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-extrabold sm:text-base">
                    {isAr ? custom.flash_title_ar : custom.flash_title_fr}
                  </p>
                  <p
                    className="truncate text-[9.5px] sm:text-xs"
                    style={{ color: universe.textMuted }}
                  >
                    {isAr
                      ? custom.flash_subtitle_ar
                      : custom.flash_subtitle_fr}
                  </p>
                </div>
              </div>

              {custom.flash_promo_code && (
                <button
                  type="button"
                  onClick={async () => {
                    await navigator.clipboard.writeText(
                      custom.flash_promo_code
                    );
                    toast.success(
                      `Code promo « ${custom.flash_promo_code} » copié !`
                    );
                  }}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-dashed px-2 py-1.5 text-[10px] font-extrabold transition-transform active:scale-95 sm:gap-2 sm:rounded-xl sm:px-3.5 sm:py-2 sm:text-xs cursor-pointer"
                  style={{
                    borderColor: accentColor,
                    backgroundColor: isDark
                      ? "rgba(0,0,0,0.4)"
                      : "rgba(255,255,255,0.92)",
                  }}
                >
                  <span>{custom.flash_promo_code}</span>
                  <Copy
                    className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                    style={{ color: accentColor }}
                  />
                </button>
              )}
            </div>
          </div>
        )}

        {/* MAIN CATALOG CONTAINER */}
        <main
          id="store-catalog-section"
          className="mx-auto w-full max-w-7xl px-2.5 pt-6 sm:px-6 sm:pt-12"
        >
          {/* 5. CATEGORIES SECTION (Sleek & compact on mobile, editorial tiles on desktop) */}
          <section className="flex flex-col justify-between gap-3 sm:gap-4 lg:flex-row lg:items-center">
            <div className="flex items-end justify-between gap-2 lg:block lg:shrink-0">
              <div>
                <p
                  className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] sm:text-xs"
                  style={{ color: typo.bodyTextColor }}
                >
                  {isAr ? custom.category_label_ar : custom.category_label_fr}
                </p>
                <h2
                  className={`mt-0.5 sm:mt-1 ${designStyle.heroTitleClass}`}
                  style={sectionHeadingStyle}
                >
                  {isAr
                    ? custom.category_heading_ar
                    : custom.category_heading_fr}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedVirtualCat("all");
                  setShowFavoritesOnly(false);
                }}
                className="inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold underline-offset-4 hover:underline sm:mt-1 sm:text-xs cursor-pointer"
                style={{ color: typo.accentTextColor }}
              >
                <span>{isAr ? "عرض الكل" : "Voir toutes"}</span>
                <span className="rtl:rotate-180">→</span>
              </button>
            </div>

            {/* Horizontal Scrollable Minimalist Category Chips on Mobile / Luxury Tiles on Desktop */}
            <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:gap-2.5">
              {/* "Tous" Tile */}
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("all");
                  setSelectedVirtualCat("all");
                  setShowFavoritesOnly(false);
                }}
                className={`flex h-9.5 shrink-0 items-center justify-center gap-1.5 border px-3 text-center transition-all active:scale-95 sm:h-23 sm:w-28 sm:flex-col sm:p-2 sm:hover:-translate-y-0.5 cursor-pointer ${designStyle.catChipClass} ${
                  selectedCategory === "all" &&
                  selectedVirtualCat === "all" &&
                  !showFavoritesOnly
                    ? ""
                    : cardDepthClass
                }`}
                style={
                  selectedCategory === "all" &&
                  selectedVirtualCat === "all" &&
                  !showFavoritesOnly
                    ? {
                        background: universe.buttonGradient,
                        color: universe.buttonText,
                        borderColor: "transparent",
                        boxShadow: `0 8px 20px -6px ${accentColor}55`,
                      }
                    : {
                        background: universe.cardBg,
                        borderColor: universe.cardBorder,
                        color: universe.textPrimary,
                      }
                }
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 sm:h-6 sm:w-6" />
                <span className="max-w-full truncate text-[11px] font-extrabold sm:text-xs">
                  {tCommon("all")}
                </span>
              </button>

              {/* Vendor's Custom Categories or Universe Signature Categories */}
              {categories.length > 0
                ? categories.map((cat, idx) => {
                    const active =
                      selectedCategory === cat.id && !showFavoritesOnly;
                    const catLabel =
                      isAr && cat.name_ar ? cat.name_ar : cat.name;
                    const fallbackIcons = [
                      "sparkles",
                      "crown",
                      "gem",
                      "flame",
                      "gift",
                    ];
                    const iconName =
                      cat.icon || fallbackIcons[idx % fallbackIcons.length];
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setSelectedCategory(cat.id);
                          setShowFavoritesOnly(false);
                        }}
                        className={`flex h-9.5 shrink-0 items-center justify-center gap-1.5 border px-3 text-center transition-all active:scale-95 sm:h-23 sm:w-28 sm:flex-col sm:p-2 sm:hover:-translate-y-0.5 cursor-pointer ${designStyle.catChipClass} ${
                          active ? "" : cardDepthClass
                        }`}
                        style={
                          active
                            ? {
                                background: universe.buttonGradient,
                                color: universe.buttonText,
                                borderColor: "transparent",
                                boxShadow: `0 8px 20px -6px ${accentColor}55`,
                              }
                            : {
                                background: universe.cardBg,
                                borderColor: universe.cardBorder,
                                color: universe.textPrimary,
                              }
                        }
                      >
                        <span
                          style={{
                            color: active ? universe.buttonText : accentColor,
                          }}
                        >
                          <RenderCategoryIcon
                            icon={iconName}
                            className="h-3.5 w-3.5 shrink-0 sm:h-6 sm:w-6"
                          />
                        </span>
                        <span className="max-w-full truncate text-[11px] font-bold sm:text-xs">
                          {catLabel}
                        </span>
                      </button>
                    );
                  })
                : universe.defaultCategories.map((vCat) => {
                    const active =
                      selectedVirtualCat === vCat.fr && !showFavoritesOnly;
                    const label = isAr ? vCat.ar : vCat.fr;
                    return (
                      <button
                        key={vCat.fr}
                        type="button"
                        onClick={() => {
                          setSelectedVirtualCat(
                            selectedVirtualCat === vCat.fr ? "all" : vCat.fr
                          );
                          setShowFavoritesOnly(false);
                        }}
                        className={`flex h-9.5 shrink-0 items-center justify-center gap-1.5 border px-3 text-center transition-all active:scale-95 sm:h-23 sm:w-28 sm:flex-col sm:p-2 sm:hover:-translate-y-0.5 cursor-pointer ${designStyle.catChipClass} ${
                          active ? "" : cardDepthClass
                        }`}
                        style={
                          active
                            ? {
                                background: universe.buttonGradient,
                                color: universe.buttonText,
                                borderColor: "transparent",
                                boxShadow: `0 8px 20px -6px ${accentColor}55`,
                              }
                            : {
                                background: universe.cardBg,
                                borderColor: universe.cardBorder,
                                color: universe.textPrimary,
                              }
                        }
                      >
                        <span
                          style={{
                            color: active ? universe.buttonText : accentColor,
                          }}
                        >
                          <RenderCategoryIcon
                            icon={vCat.icon}
                            className="h-3.5 w-3.5 shrink-0 sm:h-6 sm:w-6"
                          />
                        </span>
                        <span className="max-w-full truncate text-[11px] font-bold sm:text-xs">
                          {label}
                        </span>
                      </button>
                    );
                  })}

              {/* Sort Trigger Tile */}
              <button
                type="button"
                onClick={() => setFilterSheetOpen(true)}
                className={`flex h-9.5 shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-center transition-all sm:h-23 sm:w-24 sm:flex-col sm:rounded-2xl sm:p-2 sm:hover:-translate-y-0.5 cursor-pointer ${cardDepthClass}`}
                style={{
                  background: universe.cardBg,
                  borderColor: universe.cardBorder,
                  color: universe.textPrimary,
                }}
              >
                <SlidersHorizontal
                  className="h-3.5 w-3.5 shrink-0 sm:h-5 sm:w-5"
                  style={{ color: accentColor }}
                />
                <span className="text-[11px] font-bold">{t("sortLabel")}</span>
              </button>
            </div>
          </section>

          {/* 6. MINIMALIST ALIGNED MOBILE PRODUCT GRID + LUXURY DESKTOP GRID */}
          {filteredProducts.length === 0 ? (
            <div
              className={`mt-6 rounded-3xl border p-8 text-center sm:mt-7 sm:p-10 ${cardDepthClass}`}
              style={{
                background: universe.cardBg,
                borderColor: universe.cardBorder,
              }}
            >
              <StoreIcon className="mx-auto h-9 w-9 opacity-40 sm:h-10 sm:w-10" />
              <p className="mt-3 text-sm font-bold sm:text-base">
                {t("noProducts")}
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: universe.textMuted }}
              >
                {t("noProductsDesc")}
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4 rounded-full px-5 text-xs font-bold"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                  setSelectedVirtualCat("all");
                  setShowFavoritesOnly(false);
                }}
              >
                {tCommon("all")}
              </Button>
            </div>
          ) : (
            <div
              className={`mt-4 grid grid-cols-2 items-stretch gap-2 sm:mt-8 sm:gap-5 ${desktopGridColsClass}`}
            >
              {filteredProducts.map((product, index) => {
                const title =
                  isAr && product.name_ar ? product.name_ar : product.name;
                const imgUrl = product.images?.[0]?.url;
                const secondImgUrl = product.images?.[1]?.url;
                const isFav = favorites.includes(product.id);
                const inCartQty = cartQtyByProduct.get(product.id) || 0;
                const isOutOfStock =
                  product.track_stock &&
                  product.stock != null &&
                  product.stock <= 0;
                const hasDiscount =
                  product.compare_at_price != null &&
                  product.compare_at_price > product.price;
                const discountPct = hasDiscount
                  ? Math.round(
                      ((product.compare_at_price! - product.price) /
                        product.compare_at_price!) *
                        100
                    )
                  : 15;
                const displayOldPrice = hasDiscount
                  ? product.compare_at_price!
                  : Math.round(product.price * 1.18);

                const defaultBadge =
                  PRODUCT_BADGE_PRESETS[index % PRODUCT_BADGE_PRESETS.length];
                const matchedPreset = product.badge_text
                  ? PRODUCT_BADGE_PRESETS.find(
                      (b) => b.fr === product.badge_text
                    )
                  : null;
                const badgeLabel = product.badge_text
                  ? isAr && matchedPreset
                    ? matchedPreset.ar
                    : product.badge_text
                  : isAr
                    ? defaultBadge.ar
                    : defaultBadge.fr;
                const badgeBg = matchedPreset?.bg || defaultBadge.bg;
                const badgeTextCol = matchedPreset?.text || defaultBadge.text;

                const rating = RATINGS_LIST[index % RATINGS_LIST.length];
                const reviewsCount =
                  REVIEWS_COUNTS[index % REVIEWS_COUNTS.length];

                const ctaLabel =
                  isAr && custom.card_cta_ar
                    ? custom.card_cta_ar
                    : custom.card_cta_fr || t("addToCart");

                const variantChips =
                  product.variants && product.variants.length > 1
                    ? product.variants.slice(0, 3)
                    : [];

                return (
                  <Link
                    key={product.id}
                    href={`/${store.slug}/p/${product.id}`}
                    className={`group flex h-full flex-col justify-between overflow-hidden border p-1.5 transition-all duration-300 active:scale-[0.985] sm:p-2.5 sm:hover:-translate-y-1.5 sm:hover:shadow-xl ${designStyle.cardRadiusClass} ${cardDepthClass}`}
                    style={{
                      background: productCardSurfaceBg,
                      borderColor: productCardBorderColor,
                    }}
                  >
                    {/* Top Image Stage */}
                    <div
                      className={`relative w-full overflow-hidden ${
                        isDark ? "bg-white/[0.04]" : "bg-slate-100/80"
                      } ${designStyle.cardImgClass}`}
                    >
                      {imgUrl ? (
                        <>
                          <Image
                            src={imgUrl}
                            alt={title}
                            fill
                            loading="lazy"
                            className={`object-cover transition-all duration-500 ease-out group-hover:scale-[1.06] ${
                              secondImgUrl ? "group-hover:opacity-0" : ""
                            }`}
                            sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 22vw"
                          />
                          {secondImgUrl && (
                            <Image
                              src={secondImgUrl}
                              alt={title}
                              fill
                              loading="lazy"
                              className="object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.06] group-hover:opacity-100"
                              sizes="(max-width: 640px) 46vw, (max-width: 1024px) 31vw, 22vw"
                            />
                          )}
                        </>
                      ) : (
                        <div className="flex h-full w-full items-center justify-center opacity-30">
                          <StoreIcon className="h-6 w-6 sm:h-8 sm:w-8" />
                        </div>
                      )}

                      {/* Subtle bottom-edge vignette for badge legibility */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/28 to-transparent opacity-70 transition-opacity group-hover:opacity-90"
                      />

                      {/* Top-Start Slim Product Badge */}
                      <span
                        className={`absolute start-1.5 top-1.5 max-w-[66%] truncate px-1.5 py-0.5 text-[8px] font-extrabold leading-tight shadow-xs sm:start-2 sm:top-2 sm:px-2.5 sm:py-0.5 sm:text-[10px] ${designStyle.badgeShapeClass}`}
                        style={{
                          background: badgeBg,
                          color: badgeTextCol,
                        }}
                      >
                        {badgeLabel}
                      </span>

                      {/* Top-End Frosted Favorite Heart */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(product.id);
                        }}
                        aria-label="Favori"
                        className={`absolute end-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border backdrop-blur-md transition-all active:scale-90 sm:end-2 sm:top-2 sm:h-8 sm:w-8 sm:hover:scale-110 cursor-pointer ${
                          isFav
                            ? "border-rose-300/60 bg-white/95 shadow-sm"
                            : "border-white/30 bg-black/30 text-white hover:bg-black/45"
                        }`}
                      >
                        <Heart
                          className={`h-3.5 w-3.5 transition-transform ${
                            isFav
                              ? "scale-110 fill-rose-500 text-rose-500"
                              : "text-white"
                          }`}
                        />
                      </button>

                      {/* Bottom-Start Crisp Discount Pill (keeps price row 100% airy on mobile & web!) */}
                      {discountPct > 0 && !isOutOfStock && (
                        <span
                          className={`absolute bottom-1.5 start-1.5 px-1.5 py-0.5 text-[8.5px] font-black leading-none shadow-sm sm:bottom-2 sm:start-2 sm:px-2 sm:py-1 sm:text-[10px] ${designStyle.badgeShapeClass}`}
                          style={{
                            background: universe.buttonGradient,
                            color: typo.buttonTextColor,
                          }}
                        >
                          -{discountPct}%
                        </span>
                      )}

                      {/* Bottom-End Multi-Photo Dots Indicator */}
                      {secondImgUrl && (
                        <span className="pointer-events-none absolute bottom-2 end-2 flex items-center gap-1 rounded-full bg-black/40 px-1.5 py-1 backdrop-blur-md">
                          <span className="h-1 w-2.5 rounded-full bg-white transition-all group-hover:w-1 group-hover:bg-white/50" />
                          <span className="h-1 w-1 rounded-full bg-white/50 transition-all group-hover:w-2.5 group-hover:bg-white" />
                        </span>
                      )}

                      {isOutOfStock && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
                          <span className="rounded-full bg-white px-2.5 py-0.5 text-[9.5px] font-extrabold text-black shadow-sm sm:px-3 sm:py-1 sm:text-[10.5px]">
                            {t("outOfStock")}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Refined Card Body (Clean hierarchy for Mobile & Desktop) */}
                    <div className="flex flex-1 flex-col justify-between px-1 pt-2 pb-0.5 sm:px-1.5 sm:pt-3 sm:pb-1">
                      <div className="min-w-0 space-y-1">
                        {/* Rating + Mini Reviews Chip */}
                        {custom.show_product_ratings && (
                          <div className="flex items-center justify-between gap-1 text-[9.5px] leading-none sm:text-[11px]">
                            <span className="inline-flex items-center gap-0.5">
                              <Star
                                className="h-2.5 w-2.5 shrink-0 fill-current sm:h-3 sm:w-3"
                                style={{ color: typo.accentTextColor }}
                              />
                              <span
                                className="font-extrabold"
                                style={{ color: typo.accentTextColor }}
                              >
                                {rating}
                              </span>
                              <span
                                className="opacity-75"
                                style={{ color: typo.bodyTextColor }}
                              >
                                ({reviewsCount})
                              </span>
                            </span>
                            {product.variants && product.variants.length > 1 && (
                              <span
                                className="hidden rounded-full px-1.5 py-0.5 text-[9px] font-bold sm:inline-block"
                                style={{
                                  backgroundColor: isDark
                                    ? "rgba(255,255,255,0.08)"
                                    : "rgba(15,23,42,0.05)",
                                  color: typo.bodyTextColor,
                                }}
                              >
                                {product.variants.length}{" "}
                                {isAr ? "خيارات" : "options"}
                              </span>
                            )}
                          </div>
                        )}

                        {/* Product Title */}
                        <h3
                          className={`line-clamp-1 text-[11.5px] leading-snug sm:line-clamp-2 sm:min-h-[2.45rem] sm:text-[14px] ${designStyle.cardTitleClass}`}
                          style={{
                            fontFamily: typo.fontFamily,
                            color: typo.titleColor,
                          }}
                        >
                          {title}
                        </h3>

                        {/* Mini Variant Chips (when product has variants) */}
                        {variantChips.length > 0 && (
                          <div className="hidden flex-wrap items-center gap-1 pt-0.5 sm:flex">
                            {variantChips.map((v) => (
                              <span
                                key={v.id}
                                className="max-w-[64px] truncate rounded-md border px-1.5 py-0.5 text-[9.5px] font-semibold"
                                style={{
                                  borderColor: universe.cardBorder,
                                  color: typo.bodyTextColor,
                                }}
                              >
                                {v.value}
                              </span>
                            ))}
                            {(product.variants?.length || 0) > 3 && (
                              <span
                                className="text-[9.5px] font-bold opacity-70"
                                style={{ color: typo.bodyTextColor }}
                              >
                                +{(product.variants?.length || 0) - 3}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Hairline Divider + Airy Price Row + Tactile CTA */}
                      <div
                        className="mt-2 border-t pt-1.5 sm:mt-2.5 sm:pt-2"
                        style={{ borderColor: universe.cardBorder }}
                      >
                        <div className="flex items-baseline justify-between gap-1 whitespace-nowrap">
                          <span
                            className="truncate text-[12.5px] font-black tracking-tight sm:text-[16px]"
                            style={{ color: typo.priceColor }}
                          >
                            {formatPrice(product.price, locale)}
                          </span>
                          <span
                            className="truncate text-[9.5px] line-through opacity-55 sm:text-xs"
                            style={{ color: typo.bodyTextColor }}
                          >
                            {formatPrice(displayOldPrice, locale)}
                          </span>
                        </div>

                        <button
                          type="button"
                          disabled={isOutOfStock}
                          onClick={(e) => handleQuickAdd(e, product)}
                          className={`mt-2 flex h-8 w-full items-center justify-center gap-1.5 px-2 text-[10px] font-extrabold shadow-xs transition-all hover:brightness-110 active:scale-[0.97] disabled:opacity-40 sm:mt-2.5 sm:h-10 sm:px-3 sm:text-xs cursor-pointer ${designStyle.cardCtaClass}`}
                          style={{
                            background:
                              inCartQty > 0
                                ? "linear-gradient(135deg, #34D399 0%, #059669 100%)"
                                : universe.buttonGradient,
                            color:
                              inCartQty > 0 ? "#FFFFFF" : typo.buttonTextColor,
                          }}
                        >
                          {inCartQty > 0 ? (
                            <>
                              <Check className="h-3.5 w-3.5 shrink-0 stroke-[3]" />
                              <span className="truncate">
                                {t("addedToCart")} ({inCartQty})
                              </span>
                            </>
                          ) : (
                            <>
                              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
                              <span className="truncate">{ctaLabel}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </Link>
                );
              })}

              {/* Editorial Spotlight Card — Full-width sleek horizontal banner on mobile so 2-col product cards stay aligned! */}
              {custom.show_spotlight && (
                <div
                  className={`relative col-span-2 flex flex-row items-center justify-between gap-3 overflow-hidden rounded-[18px] border p-4 sm:col-span-1 sm:flex-col sm:items-start sm:rounded-[22px] sm:p-5 ${cardDepthClass}`}
                  style={{
                    background: isDark
                      ? universe.heroBg
                      : "linear-gradient(145deg, #131522 0%, #1F1B33 60%, #0F111C 100%)",
                    borderColor: universe.cardBorder,
                    color: "#FAF6EE",
                  }}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -end-10 h-40 w-40 rounded-full opacity-25 blur-2xl"
                    style={{ backgroundColor: accentColor }}
                  />
                  <div className="relative z-10 min-w-0">
                    <span
                      className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] sm:text-[10px]"
                      style={{ color: typo.accentTextColor }}
                    >
                      {custom.spotlight_badge_fr}
                    </span>
                    <h3
                      className="mt-1 text-base leading-snug text-white sm:mt-2 sm:text-2xl"
                      style={{
                        fontFamily: typo.fontFamily,
                        ...typo.headingStyleProps,
                      }}
                    >
                      {isAr
                        ? custom.spotlight_title_ar
                        : custom.spotlight_title_fr}
                    </h3>
                    <p
                      className={`mt-1 line-clamp-2 leading-relaxed text-white/75 sm:mt-1.5 sm:line-clamp-none ${bodySizeClass}`}
                    >
                      {isAr
                        ? custom.spotlight_sub_ar
                        : custom.spotlight_sub_fr}
                    </p>
                  </div>

                  <div className="relative z-10 shrink-0 sm:mt-5">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-8.5 items-center gap-1.5 rounded-full border px-3.5 text-[11px] font-extrabold transition-all hover:bg-white/10 sm:h-9 sm:gap-2 sm:px-4 sm:text-xs"
                      style={{
                        borderColor: typo.accentTextColor,
                        color: typo.accentTextColor,
                      }}
                    >
                      <span>
                        {isAr
                          ? custom.spotlight_cta_ar
                          : custom.spotlight_cta_fr}
                      </span>
                      <span className="rtl:rotate-180">→</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* 7. CUSTOMER REVIEWS & TESTIMONIALS (Modern compact smartphone snap-carousel + desktop grid) */}
          {custom.show_testimonials && custom.testimonials.length > 0 && (
            <section
              id="store-testimonials-section"
              className="mt-7 sm:mt-16"
            >
              <div className="flex items-end justify-between gap-2">
                <div>
                  <p
                    className="text-[9px] font-extrabold uppercase tracking-[0.2em] sm:text-xs"
                    style={{ color: typo.accentTextColor }}
                  >
                    ★ 100% VÉRIFIÉS
                  </p>
                  <h2
                    className="mt-0.5 tracking-tight sm:mt-1"
                    style={sectionHeadingStyle}
                  >
                    {isAr
                      ? custom.testimonials_title_ar
                      : custom.testimonials_title_fr}
                  </h2>
                </div>

                <span
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-extrabold sm:px-3 sm:text-xs"
                  style={{
                    borderColor: universe.cardBorder,
                    background: universe.cardBg,
                    color: accentColor,
                  }}
                >
                  <Star className="h-2.5 w-2.5 fill-current sm:h-3 sm:w-3" />
                  <span>4.9/5</span>
                </span>
              </div>

              <div className="no-scrollbar mt-3 flex snap-x snap-mandatory gap-1.5 overflow-x-auto pb-1 sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-3.5 sm:overflow-visible sm:pb-0 lg:grid-cols-3">
                {custom.testimonials.map((rev, idx) => (
                  <div
                    key={rev.id || idx}
                    className={`flex w-[212px] shrink-0 snap-start flex-col justify-between rounded-[15px] border p-2.5 transition-transform sm:w-auto sm:rounded-2xl sm:p-5 sm:hover:-translate-y-0.5 ${cardDepthClass}`}
                    style={{
                      background: universe.cardBg,
                      borderColor: universe.cardBorder,
                    }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5">
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: rev.rating || 5 }).map(
                            (_, sIdx) => (
                              <Star
                                key={sIdx}
                                className="h-2.5 w-2.5 fill-current sm:h-3.5 sm:w-3.5"
                                style={{ color: accentColor }}
                              />
                            )
                          )}
                        </div>
                        {rev.product_name && (
                          <span
                            className="max-w-[105px] truncate rounded-full px-1.5 py-0.5 text-[8.5px] font-bold sm:max-w-none sm:px-2.5 sm:text-[10px]"
                            style={{
                              backgroundColor: `${accentColor}1A`,
                              color: accentColor,
                            }}
                          >
                            {rev.product_name}
                          </span>
                        )}
                      </div>

                      <p
                        className={`mt-2 line-clamp-3 leading-snug sm:mt-3 sm:line-clamp-none sm:leading-relaxed ${bodySizeClass}`}
                        style={{ color: typo.bodyTextColor }}
                      >
                        &ldquo;
                        {isAr && rev.comment_ar
                          ? rev.comment_ar
                          : rev.comment_fr}
                        &rdquo;
                      </p>
                    </div>

                    <div
                      className="mt-2.5 flex items-center justify-between gap-1.5 border-t pt-2 text-[10px] sm:mt-4 sm:pt-3 sm:text-xs"
                      style={{ borderColor: universe.cardBorder }}
                    >
                      <div className="flex min-w-0 items-center gap-1.5">
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[8.5px] font-extrabold sm:h-6 sm:w-6 sm:text-[10px]"
                          style={{
                            backgroundColor: `${accentColor}20`,
                            color: accentColor,
                          }}
                        >
                          {getInitials(rev.customer_name)}
                        </span>
                        <span className="truncate font-extrabold">
                          {rev.customer_name}
                        </span>
                      </div>
                      {rev.city && (
                        <span
                          className="shrink-0 text-[9px] sm:text-xs"
                          style={{ color: universe.textMuted }}
                        >
                          {rev.city}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 8. INFOS, LIVRAISON & FAQ (Sleek modern smartphone bento + tight accordion) */}
          {custom.show_faq && custom.faqs.length > 0 && (
            <section id="store-faq-section" className="mt-7 sm:mt-16">
              <div>
                <p
                  className="text-[9px] font-extrabold uppercase tracking-[0.2em] sm:text-xs"
                  style={{ color: typo.accentTextColor }}
                >
                  INFOS & LIVRAISON
                </p>
                <h2
                  className="mt-0.5 tracking-tight sm:mt-1"
                  style={sectionHeadingStyle}
                >
                  {isAr ? custom.faq_title_ar : custom.faq_title_fr}
                </h2>
              </div>

              {/* Modern Compact 3-Tile Delivery & Info Micro-Bento on Mobile */}
              <div className="mt-2.5 grid grid-cols-3 gap-1.5 sm:hidden">
                <div
                  className={`flex flex-col items-center justify-center rounded-[13px] border px-1.5 py-2 text-center ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <Truck className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 text-[9.5px] font-extrabold leading-tight">
                    24h–48h
                  </span>
                  <span
                    className="text-[8.5px] leading-tight"
                    style={{ color: universe.textMuted }}
                  >
                    {formatPrice(store.default_delivery_fee, locale)}
                  </span>
                </div>

                <div
                  className={`flex flex-col items-center justify-center rounded-[13px] border px-1.5 py-2 text-center ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 text-[9.5px] font-extrabold leading-tight">
                    {isAr ? "الدفع عند الاستلام" : "Paiement COD"}
                  </span>
                  <span
                    className="text-[8.5px] leading-tight"
                    style={{ color: universe.textMuted }}
                  >
                    {isAr ? "100% آمن" : "Cash à l'arrivée"}
                  </span>
                </div>

                <a
                  href={waUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`flex flex-col items-center justify-center rounded-[13px] border px-1.5 py-2 text-center active:scale-95 ${cardDepthClass}`}
                  style={{
                    background: universe.cardBg,
                    borderColor: universe.cardBorder,
                  }}
                >
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: `${accentColor}1A`,
                      color: accentColor,
                    }}
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                  </span>
                  <span className="mt-1 text-[9.5px] font-extrabold leading-tight">
                    WhatsApp
                  </span>
                  <span
                    className="text-[8.5px] leading-tight"
                    style={{ color: universe.textMuted }}
                  >
                    {isAr ? "رد سريع" : "Réponse 7j/7"}
                  </span>
                </a>
              </div>

              <div className="mt-2 grid grid-cols-1 gap-1.5 sm:mt-5 sm:grid-cols-2 sm:gap-3">
                {custom.faqs.map((faq, idx) => {
                  const isOpen = openFaqId === (faq.id || String(idx));
                  return (
                    <div
                      key={faq.id || idx}
                      className={`overflow-hidden rounded-[13px] border transition-all sm:rounded-2xl ${cardDepthClass}`}
                      style={{
                        background: universe.cardBg,
                        borderColor: universe.cardBorder,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenFaqId(isOpen ? null : faq.id || String(idx))
                        }
                        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-start text-[11px] font-extrabold leading-snug sm:gap-3 sm:p-4 sm:text-sm cursor-pointer"
                      >
                        <span>
                          {isAr && faq.question_ar
                            ? faq.question_ar
                            : faq.question_fr}
                        </span>
                        <span
                          className="flex h-5.5 w-5.5 shrink-0 items-center justify-center rounded-full sm:h-7 sm:w-7"
                          style={{
                            backgroundColor: `${accentColor}18`,
                            color: accentColor,
                          }}
                        >
                          <ChevronDown
                            className={`h-3 w-3 transition-transform sm:h-4 sm:w-4 ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </span>
                      </button>
                      {isOpen && (
                        <div
                          className={`border-t px-3 pb-2.5 pt-2 leading-relaxed sm:px-4 sm:pb-4 sm:pt-2.5 ${bodySizeClass}`}
                          style={{
                            borderColor: universe.cardBorder,
                            color: typo.bodyTextColor,
                          }}
                        >
                          {isAr && faq.answer_ar
                            ? faq.answer_ar
                            : faq.answer_fr}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* 9. RICH CUSTOMIZABLE STORE FOOTER & CONTACT HUB (Sleek compact mobile card) */}
          <footer
            className={`mt-7 rounded-[18px] border p-3.5 sm:mt-16 sm:rounded-3xl sm:p-8 ${cardDepthClass}`}
            style={{
              background: universe.cardBg,
              borderColor: universe.cardBorder,
            }}
          >
            <div className="flex flex-col justify-between gap-3.5 sm:gap-6 lg:flex-row lg:items-center">
              <div className="max-w-md space-y-1 sm:space-y-2">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span
                    className="text-base sm:text-xl"
                    style={{
                      fontFamily: typo.fontFamily,
                      ...typo.headingStyleProps,
                      color: typo.titleColor,
                    }}
                  >
                    {store.name}
                  </span>
                  <BadgeCheck
                    className="h-4 w-4 sm:h-4.5 sm:w-4.5"
                    style={{ color: typo.accentTextColor }}
                  />
                </div>
                <p
                  className={`leading-relaxed ${bodySizeClass}`}
                  style={{ color: typo.bodyTextColor }}
                >
                  {isAr
                    ? custom.about_story_ar || storeDescription
                    : custom.about_story_fr || storeDescription}
                </p>
                {(isAr ? custom.return_policy_ar : custom.return_policy_fr) && (
                  <p
                    className="text-[10px] font-semibold sm:text-[11px]"
                    style={{ color: typo.accentTextColor }}
                  >
                    ✓{" "}
                    {isAr ? custom.return_policy_ar : custom.return_policy_fr}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] sm:gap-2.5 sm:text-xs">
                {custom.physical_address && (
                  <a
                    href={custom.google_maps_url || "#"}
                    target={custom.google_maps_url ? "_blank" : undefined}
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <MapPin
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>{custom.physical_address}</span>
                  </a>
                )}

                {custom.opening_hours_fr && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-semibold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <Clock
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>{custom.opening_hours_fr}</span>
                  </span>
                )}

                {custom.phone_contact && (
                  <a
                    href={`tel:${custom.phone_contact}`}
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <Phone
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>{custom.phone_contact}</span>
                  </a>
                )}

                {store.instagram_url && (
                  <a
                    href={store.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <Instagram
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>Instagram</span>
                  </a>
                )}

                {store.facebook_url && (
                  <a
                    href={store.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <Facebook
                      className="h-3 w-3 sm:h-3.5 sm:w-3.5"
                      style={{ color: accentColor }}
                    />
                    <span>Facebook</span>
                  </a>
                )}

                {custom.tiktok_url && (
                  <a
                    href={custom.tiktok_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold sm:gap-1.5 sm:px-3.5 sm:py-2"
                    style={{ borderColor: universe.cardBorder }}
                  >
                    <span>TikTok</span>
                  </a>
                )}
              </div>
            </div>

            <div
              className="mt-3.5 flex flex-col items-center justify-between gap-1.5 border-t pt-3 text-[10px] sm:mt-5 sm:flex-row sm:gap-2 sm:pt-4 sm:text-[11px]"
              style={{
                borderColor: universe.cardBorder,
                color: universe.textMuted,
              }}
            >
              <span>
                {isAr ? custom.footer_note_ar : custom.footer_note_fr}
              </span>

              {store.plan === "free" && (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1 font-semibold hover:underline"
                >
                  <span>{tCommon("createdWith")}</span>
                  <span
                    className="font-extrabold"
                    style={{ color: accentColor }}
                  >
                    {siteConfig.name}
                  </span>
                </Link>
              )}
            </div>
          </footer>
        </main>
      </div>

      {/* FLOATING BOTTOM-START AMBIANCE TOGGLE (☀️/🌙) & WHATSAPP BUTTON */}
      <div className="fixed bottom-20 start-3 z-30 flex flex-col gap-2.5 md:bottom-6 md:start-5">
        <button
          type="button"
          onClick={() => setOverrideAmbiance((v) => !v)}
          title={
            isDark ? "Basculer en mode clair" : "Basculer en mode sombre luxe"
          }
          aria-label="Changer l'ambiance"
          className="flex h-10 w-10 items-center justify-center rounded-full border shadow-lg backdrop-blur-md transition-transform hover:scale-110 active:scale-95 sm:h-11 sm:w-11 cursor-pointer"
          style={{
            backgroundColor: isDark
              ? "rgba(22, 18, 15, 0.9)"
              : "rgba(255, 255, 255, 0.95)",
            borderColor: universe.cardBorder,
            color: accentColor,
          }}
        >
          {isDark ? (
            <Sun className="h-4.5 w-4.5" />
          ) : (
            <Moon className="h-4.5 w-4.5" />
          )}
        </button>

        <a
          href={waUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="WhatsApp"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(37,211,102,0.45)] transition-transform hover:scale-110 active:scale-95 sm:h-12 sm:w-12"
        >
          <MessageCircle className="h-5.5 w-5.5 fill-current" />
        </a>
      </div>

      {/* FLOATING CART BAR ON MOBILE */}
      {itemCount > 0 && (
        <div className="fixed inset-x-3 bottom-[70px] z-30 md:hidden">
          <div
            className="flex w-full items-center justify-between rounded-2xl p-1.5 ps-3.5 shadow-2xl"
            style={{
              background: universe.buttonGradient,
              color: universe.buttonText,
            }}
          >
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-2.5 py-1 text-start cursor-pointer"
            >
              <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-black/15">
                <ShoppingBag className="h-4 w-4" />
                <span className="absolute -end-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white">
                  {itemCount}
                </span>
              </span>
              <div>
                <p className="text-[9.5px] font-bold leading-none opacity-80">
                  {t("navCart")}
                </p>
                <p className="mt-0.5 text-xs font-extrabold leading-none">
                  {formatPrice(subtotal, locale)}
                </p>
              </div>
            </button>

            <Link
              href={`/${store.slug}/checkout`}
              className="inline-flex items-center gap-1 rounded-xl bg-black/85 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-transform active:scale-95"
            >
              <span>{t("checkoutBtn")}</span>
              <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      )}

      {/* SMARTPHONE FLOATING GLASS BOTTOM NAVIGATION DOCK */}
      <nav
        className="fixed inset-x-3 bottom-2 z-30 rounded-[22px] border p-1.5 shadow-[0_14px_34px_-10px_rgba(0,0,0,0.45)] backdrop-blur-2xl md:hidden"
        style={{
          backgroundColor: isDark
            ? "rgba(14, 12, 10, 0.92)"
            : "rgba(15, 18, 32, 0.92)",
          borderColor: "rgba(255,255,255,0.12)",
          color: "#FFFFFF",
        }}
      >
        <div className="grid grid-cols-5 items-center gap-0.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory("all");
              setSelectedVirtualCat("all");
              setShowFavoritesOnly(false);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[9.5px] font-extrabold transition-all active:scale-95 cursor-pointer"
            style={
              !showFavoritesOnly
                ? {
                    background: universe.buttonGradient,
                    color: typo.buttonTextColor,
                  }
                : undefined
            }
          >
            <Home className="h-3.5 w-3.5" />
            <span className="truncate">{t("navHome")}</span>
          </button>

          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[9.5px] font-semibold text-white/75 transition-all hover:text-white active:scale-95 cursor-pointer"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span className="truncate">{t("navCategories")}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowFavoritesOnly((v) => !v);
              scrollToCatalog();
            }}
            className={`relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[9.5px] transition-all active:scale-95 cursor-pointer ${
              showFavoritesOnly
                ? "bg-rose-500/20 font-extrabold text-rose-300"
                : "font-semibold text-white/75 hover:text-white"
            }`}
          >
            <span className="relative">
              <Heart
                className={`h-3.5 w-3.5 ${
                  showFavoritesOnly ? "fill-rose-400 text-rose-400" : ""
                }`}
              />
              {favorites.length > 0 && (
                <span className="absolute -end-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-extrabold text-white">
                  {favorites.length}
                </span>
              )}
            </span>
            <span className="truncate">{isAr ? "المفضلة" : "Favoris"}</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[9.5px] font-semibold text-white/75 transition-all hover:text-white active:scale-95 cursor-pointer"
          >
            <span className="relative">
              <ShoppingBag className="h-3.5 w-3.5" />
              {itemCount > 0 && (
                <span className="absolute -end-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-extrabold text-white">
                  {itemCount}
                </span>
              )}
            </span>
            <span className="truncate">{t("navCart")}</span>
          </button>

          <button
            type="button"
            onClick={() => setInfoSheetOpen(true)}
            className="flex flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[9.5px] font-semibold text-white/75 transition-all hover:text-white active:scale-95 cursor-pointer"
          >
            <StoreIcon className="h-3.5 w-3.5" />
            <span className="truncate">{t("navInfo")}</span>
          </button>
        </div>
      </nav>

      {/* Bottom Sheet: Sort & Categories */}
      <Sheet open={filterSheetOpen} onOpenChange={setFilterSheetOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>
              {t("navCategories")} & {t("sortLabel")}
            </SheetTitle>
          </SheetHeader>
          <div className="space-y-5 p-5">
            {categories.length > 0 && (
              <div>
                <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {t("navCategories")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory("all");
                      setFilterSheetOpen(false);
                    }}
                    className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                      selectedCategory === "all"
                        ? "border-[#121526] bg-[#121526] text-white"
                        : "border-slate-200 bg-white text-slate-700"
                    }`}
                  >
                    {tCommon("all")}
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setFilterSheetOpen(false);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer ${
                        selectedCategory === cat.id
                          ? "border-[#5B3CF5] bg-[#5B3CF5] text-white"
                          : "border-slate-200 bg-white text-slate-700"
                      }`}
                    >
                      <RenderCategoryIcon
                        icon={cat.icon}
                        className="h-3.5 w-3.5"
                      />
                      <span>
                        {isAr && cat.name_ar ? cat.name_ar : cat.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="mb-2.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {t("sortLabel")}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { key: "newest", label: t("sortNewest") },
                  { key: "price_asc", label: t("sortPriceAsc") },
                  { key: "price_desc", label: t("sortPriceDesc") },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => {
                      setSortBy(opt.key as typeof sortBy);
                      setFilterSheetOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer"
                    style={
                      sortBy === opt.key
                        ? {
                            background: universe.buttonGradient,
                            color: universe.buttonText,
                            borderColor: "transparent",
                          }
                        : undefined
                    }
                  >
                    {sortBy === opt.key && <Check className="h-3 w-3" />}
                    <span>{opt.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      {/* Bottom Sheet: Store Info & Contacts */}
      <Sheet open={infoSheetOpen} onOpenChange={setInfoSheetOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{store.name}</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 p-5">
            {(custom.about_story_fr || storeDescription) && (
              <p className="text-sm leading-relaxed text-muted-foreground">
                {custom.about_story_fr || storeDescription}
              </p>
            )}
            <div className="space-y-2 rounded-2xl bg-muted/50 p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{t("codBadge")}</span>
                <span className="font-bold text-emerald-700">✓ 100%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  {t("fastDelivery")}
                </span>
                <span className="font-bold">
                  {formatPrice(store.default_delivery_fee, locale)}
                </span>
              </div>
              {custom.physical_address && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Adresse</span>
                  <span className="font-bold">{custom.physical_address}</span>
                </div>
              )}
              {custom.opening_hours_fr && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Horaires</span>
                  <span className="font-bold">{custom.opening_hours_fr}</span>
                </div>
              )}
              {custom.email_contact && (
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">
                    <Mail className="me-1 inline h-3.5 w-3.5" />
                    Email
                  </span>
                  <span className="font-bold">{custom.email_contact}</span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {store.instagram_url && (
                <a
                  href={store.instagram_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border bg-pink-50 px-3 text-xs font-bold text-pink-700"
                >
                  <Instagram className="h-4 w-4" />
                  Instagram
                </a>
              )}
              {store.facebook_url && (
                <a
                  href={store.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border bg-blue-50 px-3 text-xs font-bold text-blue-700"
                >
                  <Facebook className="h-4 w-4" />
                  Facebook
                </a>
              )}
              {custom.tiktok_url && (
                <a
                  href={custom.tiktok_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-2xl border bg-slate-900 px-3 text-xs font-bold text-white"
                >
                  TikTok
                </a>
              )}
            </div>

            <Button
              variant="whatsapp"
              size="lg"
              asChild
              className="w-full rounded-2xl"
            >
              <a href={waUrl} target="_blank" rel="noreferrer">
                <MessageCircle className="h-5 w-5" />
                {t("contactWhatsApp")}
              </a>
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Mobile Quick-Add Variant Picker Bottom Sheet */}
      <Sheet
        open={Boolean(quickVariantProduct)}
        onOpenChange={(open) => !open && setQuickVariantProduct(null)}
      >
        <SheetContent side="bottom">
          {quickVariantProduct && (
            <>
              <SheetHeader>
                <SheetTitle>
                  {isAr && quickVariantProduct.name_ar
                    ? quickVariantProduct.name_ar
                    : quickVariantProduct.name}
                </SheetTitle>
              </SheetHeader>
              <div className="space-y-4 p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  {quickVariantProduct.variants?.[0]?.name || t("variants")}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(quickVariantProduct.variants || []).map((variant) => {
                    const price =
                      Number(quickVariantProduct.price) +
                      Number(variant.price_adjustment || 0);
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          addItem({
                            productId: quickVariantProduct.id,
                            name: quickVariantProduct.name,
                            nameAr: quickVariantProduct.name_ar,
                            price,
                            image:
                              quickVariantProduct.images?.[0]?.url || null,
                            variantId: variant.id,
                            variantLabel: `${variant.name}: ${variant.value}`,
                            quantity: 1,
                          });
                          toast.success(
                            `${quickVariantProduct.name} (${variant.value}) — ${t(
                              "addedToCart"
                            )}`
                          );
                          setQuickVariantProduct(null);
                        }}
                        className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-3.5 text-start text-[#0B0E1D] transition-all hover:border-slate-400 active:scale-[0.98] cursor-pointer"
                      >
                        <span className="text-xs font-extrabold sm:text-sm">
                          {variant.value}
                        </span>
                        <span
                          className="mt-1 text-xs font-bold"
                          style={{ color: accentColor }}
                        >
                          {formatPrice(price, locale)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <CartDrawer store={store} />
    </div>
  );
}
