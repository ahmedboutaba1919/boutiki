"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  Crown,
  Package,
  AlertTriangle,
  Layers,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card } from "@/components/ui/card";
import { CategoriesManager, RenderCategoryIcon } from "./categories-manager";
import { siteConfig } from "@/config/site";
import { formatPrice, getSubscriptionStatus } from "@/lib/utils";
import type { Category, Product, Store } from "@/types/database";

export function ProductsManager({
  store,
  initialProducts,
  initialCategories = [],
}: {
  store: Store;
  initialProducts: Product[];
  initialCategories?: Category[];
}) {
  const locale = useLocale();
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [showCategoryStudio, setShowCategoryStudio] = useState(false);
  const [search, setSearch] = useState("");

  const sub = getSubscriptionStatus(store);
  const maxFree = siteConfig.plans.free.maxProducts;
  const isFree = !sub.isPro;
  const limitReached = sub.isExpired || (isFree && products.length >= maxFree);

  const filtered = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.name_ar && p.name_ar.toLowerCase().includes(search.toLowerCase()));
    const matchesCat =
      selectedCategoryId === "all"
        ? true
        : selectedCategoryId === "uncategorized"
          ? !p.category_id
          : p.category_id === selectedCategoryId;
    return matchesSearch && matchesCat;
  });

  async function toggleActive(product: Product) {
    const next = !product.is_active;
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, is_active: next } : p))
    );
    const res = await fetch(`/api/dashboard/products/${product.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
    if (!res.ok) {
      toast.error("Erreur lors de la mise à jour");
      router.refresh();
    } else {
      toast.success(next ? tCommon("active") : tCommon("inactive"));
    }
  }

  async function handleDelete(product: Product) {
    if (!confirm(`Supprimer définitivement « ${product.name} » ?`)) return;
    const res = await fetch(`/api/dashboard/products/${product.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Erreur lors de la suppression");
      return;
    }
    setProducts((prev) => prev.filter((p) => p.id !== product.id));
    toast.success(tCommon("delete"));
    router.refresh();
  }

  return (
    <div className="space-y-3.5 sm:space-y-5">
      <div className="flex items-center justify-between gap-2.5">
        <div>
          <h1 className="text-lg font-extrabold tracking-tight text-[#121526] sm:text-2xl">
            {t("productsTitle")}
          </h1>
          <p className="text-xs text-slate-500 sm:text-sm">
            {products.length}{" "}
            {locale === "ar" ? "منتج في متجرك" : "produits au catalogue"}
          </p>
        </div>

        {limitReached ? (
          <Button
            asChild
            size="sm"
            className="h-9 rounded-xl bg-amber-500 px-3.5 text-xs font-extrabold hover:bg-amber-600 sm:h-10 sm:px-4 sm:text-sm"
          >
            <Link href="/dashboard/subscription">
              <Crown className="h-3.5 w-3.5" />
              {t("upgradeToPro")}
            </Link>
          </Button>
        ) : (
          <Button
            asChild
            size="sm"
            className="boutiki-pro-gradient h-9 rounded-xl border-0 px-3.5 text-xs font-extrabold text-white sm:h-10 sm:px-4 sm:text-sm"
          >
            <Link href="/dashboard/products/new">
              <Plus className="h-4 w-4" />
              {t("addProduct")}
            </Link>
          </Button>
        )}
      </div>

      {/* Slim Free Plan 10-Product Limit Bar */}
      {isFree && (
        <div
          className={`flex items-center justify-between gap-2.5 rounded-2xl border px-3.5 py-2.5 sm:p-4 ${
            limitReached
              ? "border-amber-300 bg-amber-50 text-amber-950"
              : "border-[#5B3CF5]/15 bg-white shadow-2xs"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            {limitReached ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
            ) : (
              <Crown className="h-4 w-4 shrink-0 text-[#5B3CF5]" />
            )}
            <div className="min-w-0 text-xs sm:text-sm">
              <p className="truncate font-bold text-[#121526]">
                {t("productsLimitBanner", {
                  count: products.length,
                  max: maxFree,
                })}
              </p>
              {limitReached && (
                <p className="mt-0.5 line-clamp-1 text-[11px] text-amber-800">
                  {t("productsLimitReached")}
                </p>
              )}
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            asChild
            className="h-8 shrink-0 rounded-xl border-[#5B3CF5]/25 text-xs font-bold text-[#5B3CF5]"
          >
            <Link href="/dashboard/subscription">{t("upgradeToPro")}</Link>
          </Button>
        </div>
      )}

      {/* Compact Search & Category Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute inset-y-0 start-3 my-auto h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tCommon("search")}
            className="h-9.5 rounded-xl border-slate-200/90 bg-white ps-9 text-xs shadow-2xs sm:h-10.5 sm:text-sm"
          />
        </div>

        <Button
          type="button"
          variant={showCategoryStudio ? "default" : "outline"}
          size="sm"
          onClick={() => setShowCategoryStudio((v) => !v)}
          className="h-9.5 rounded-xl text-xs font-extrabold sm:h-10.5"
        >
          <Layers className="h-3.5 w-3.5" />
          <span>
            {showCategoryStudio
              ? "Masquer l'éditeur de catégories"
              : `Gérer mes catégories (${categories.length})`}
          </span>
        </Button>
      </div>

      {/* Category Filter Pills */}
      <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategoryId("all")}
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
            selectedCategoryId === "all"
              ? "border-[#121526] bg-[#121526] text-white shadow-2xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          <span>Tous ({products.length})</span>
        </button>
        {categories.map((cat) => {
          const active = selectedCategoryId === cat.id;
          const count = products.filter((p) => p.category_id === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategoryId(cat.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                active
                  ? "border-[#5B3CF5] bg-[#5B3CF5] text-white shadow-2xs"
                  : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <RenderCategoryIcon icon={cat.icon} className="h-3.5 w-3.5" />
              <span>{locale === "ar" && cat.name_ar ? cat.name_ar : cat.name}</span>
              <span className="opacity-70">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Inline Collapsible Category Studio */}
      {showCategoryStudio && (
        <div className="rounded-3xl border-2 border-[#5B3CF5]/25 bg-[#FAF9FF] p-3.5 sm:p-5">
          <CategoriesManager
            store={store}
            initialCategories={categories}
            products={products}
            onCategoriesChange={setCategories}
            compact
          />
        </div>
      )}

      {/* Product Grid — Compact, Modern Cards Optimized for Smartphone */}
      {filtered.length === 0 ? (
        <Card className="rounded-2xl border-slate-200/85 p-8 text-center shadow-2xs">
          <Package className="mx-auto h-9 w-9 text-slate-300" />
          <p className="mt-2.5 text-sm font-bold text-[#121526]">
            {locale === "ar" ? "لا توجد منتجات" : "Aucun produit"}
          </p>
          {!limitReached && (
            <Button asChild size="sm" className="mt-4 rounded-xl">
              <Link href="/dashboard/products/new">
                <Plus className="h-4 w-4" />
                {t("addProduct")}
              </Link>
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((product) => {
            const img = product.images?.[0]?.url;
            const title =
              locale === "ar" && product.name_ar ? product.name_ar : product.name;
            return (
              <div
                key={product.id}
                className="boutiki-product-card flex flex-col justify-between rounded-[20px] p-1.5 sm:rounded-[22px] sm:p-2"
              >
                <div className="relative aspect-[4/4.2] w-full overflow-hidden rounded-[14px] bg-[#F2F4F8] sm:rounded-[16px]">
                  {img ? (
                    <Image
                      src={img}
                      alt={title}
                      fill
                      className={`object-cover transition-opacity ${
                        product.is_active ? "opacity-100" : "opacity-50 grayscale"
                      }`}
                      sizes="(max-width: 640px) 48vw, 22vw"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-300">
                      <Package className="h-7 w-7" />
                    </div>
                  )}

                  {/* Active Switch Pill */}
                  <div className="absolute end-2 top-2 rounded-full bg-white/92 px-1 py-0.5 shadow-2xs backdrop-blur-md">
                    <Switch
                      checked={product.is_active}
                      onCheckedChange={() => toggleActive(product)}
                      aria-label="Activer le produit"
                      className="scale-75 sm:scale-85"
                    />
                  </div>

                  {/* Status Pill + Featured / Badge */}
                  <div className="absolute start-2 top-2 flex flex-col items-start gap-1">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold leading-none text-white shadow-2xs ${
                        product.is_active ? "bg-emerald-500/95" : "bg-slate-600/90"
                      }`}
                    >
                      {product.is_active ? tCommon("active") : tCommon("inactive")}
                    </span>
                    {product.badge_text && (
                      <span className="rounded-full bg-amber-500/95 px-2 py-0.5 text-[8.5px] font-extrabold leading-none text-white shadow-2xs">
                        {product.badge_text}
                      </span>
                    )}
                    {product.is_featured && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#5B3CF5]/95 px-2 py-0.5 text-[8.5px] font-extrabold leading-none text-white shadow-2xs">
                        <Star className="h-2.5 w-2.5 fill-current" />
                        Hero
                      </span>
                    )}
                  </div>

                  {product.track_stock && (
                    <span className="absolute bottom-2 start-2 rounded-full bg-black/55 px-2 py-0.5 text-[9px] font-semibold leading-none text-white backdrop-blur-xs">
                      Stock: {product.stock ?? 0}
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between px-1 pt-2 pb-1 sm:px-1.5">
                  <div>
                    <h3 className="line-clamp-1 text-[12px] font-semibold leading-snug text-[#0B0E1D] sm:text-[13.5px]">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-extrabold tracking-tight text-[#0B0E1D] sm:text-[15px]">
                      {formatPrice(product.price, locale)}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 pt-1.5">
                    <Link
                      href={`/dashboard/products/${product.id}`}
                      className="inline-flex h-7.5 flex-1 items-center justify-center gap-1 rounded-full border border-slate-200/90 bg-slate-50 px-2.5 text-[11px] font-bold text-slate-700 transition-colors hover:bg-slate-100 sm:h-8"
                    >
                      <Edit3 className="h-3 w-3 text-[#5B3CF5]" />
                      <span>{tCommon("edit")}</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      aria-label={tCommon("delete")}
                      className="inline-flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full text-rose-500 transition-colors hover:bg-rose-50 hover:text-rose-600 sm:h-8 sm:w-8 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
