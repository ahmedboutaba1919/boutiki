"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Upload,
  X,
  Plus,
  Trash2,
  Loader2,
  Save,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhotoEnhancerModal } from "./photo-enhancer-modal";
import { PRODUCT_BADGE_PRESETS } from "@/lib/constants";
import { compressImageFile } from "@/lib/utils";
import type { Category, Product } from "@/types/database";

interface VariantDraft {
  name: string;
  value: string;
  price_adjustment: string;
  stock: string;
}

interface ProductFormProps {
  userId?: string;
  storeName?: string;
  storeUniverse?: string | null;
  storePrimaryColor?: string | null;
  categories: Category[];
  initialProduct?: Product | null;
}

export function ProductForm({
  storeName,
  storeUniverse,
  storePrimaryColor,
  categories: initialCategories,
  initialProduct,
}: ProductFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialProduct);

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addingCat, setAddingCat] = useState(false);

  const [name, setName] = useState(initialProduct?.name || "");
  const [nameAr, setNameAr] = useState(initialProduct?.name_ar || "");
  const [description, setDescription] = useState(
    initialProduct?.description || ""
  );
  const [descriptionAr, setDescriptionAr] = useState(
    initialProduct?.description_ar || ""
  );
  const [price, setPrice] = useState(
    initialProduct ? String(initialProduct.price) : ""
  );
  const [compareAtPrice, setCompareAtPrice] = useState(
    initialProduct?.compare_at_price != null
      ? String(initialProduct.compare_at_price)
      : ""
  );
  const [categoryId, setCategoryId] = useState(
    initialProduct?.category_id || ""
  );
  const [trackStock, setTrackStock] = useState(
    initialProduct?.track_stock || false
  );
  const [stock, setStock] = useState(
    initialProduct?.stock != null ? String(initialProduct.stock) : "10"
  );
  const [isActive, setIsActive] = useState(initialProduct?.is_active ?? true);
  const [isFeatured, setIsFeatured] = useState(
    initialProduct?.is_featured ?? false
  );
  const [badgeText, setBadgeText] = useState(
    initialProduct?.badge_text || ""
  );

  const [images, setImages] = useState<string[]>(
    (initialProduct?.images || []).map((i) => i.url)
  );
  const [uploading, setUploading] = useState(false);
  const [enhancingIdx, setEnhancingIdx] = useState<number | null>(null);

  const [variants, setVariants] = useState<VariantDraft[]>(
    (initialProduct?.variants || []).map((v) => ({
      name: v.name,
      value: v.value,
      price_adjustment: String(v.price_adjustment || 0),
      stock: v.stock != null ? String(v.stock) : "",
    }))
  );
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(
      initialProduct?.name_ar ||
        initialProduct?.description_ar ||
        (initialProduct?.variants && initialProduct.variants.length > 0)
    )
  );

  const [saving, setSaving] = useState(false);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      toast.error("Maximum 5 photos par produit");
      return;
    }

    setUploading(true);
    try {
      const uploadedUrls: string[] = [];

      for (const file of files.slice(0, remaining)) {
        const compressed = await compressImageFile(file, 1200, 0.82);
        const formData = new FormData();
        formData.append("file", compressed);
        formData.append("kind", "product");

        const res = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || "Erreur upload photo");
          continue;
        }
        uploadedUrls.push(data.url);
      }

      setImages((prev) => [...prev, ...uploadedUrls]);
      if (uploadedUrls.length > 0) {
        toast.success(
          `${uploadedUrls.length} photo(s) compressée(s) et enregistrée(s)`
        );
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleAddCategory() {
    if (!newCategoryName.trim()) return;
    setAddingCat(true);
    try {
      const res = await fetch("/api/dashboard/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur création catégorie");
        return;
      }
      setCategories((prev) => [...prev, data.category]);
      setCategoryId(data.category.id);
      setNewCategoryName("");
      toast.success("Catégorie créée");
    } finally {
      setAddingCat(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        name,
        name_ar: nameAr || null,
        description,
        description_ar: descriptionAr || null,
        price: Number(price),
        compare_at_price: compareAtPrice ? Number(compareAtPrice) : null,
        category_id: categoryId || null,
        track_stock: trackStock,
        stock: trackStock ? Number(stock || 0) : null,
        is_active: isActive,
        is_featured: isFeatured,
        badge_text: badgeText.trim() || null,
        images,
        variants: variants
          .filter((v) => v.name.trim() && v.value.trim())
          .map((v) => ({
            name: v.name.trim(),
            value: v.value.trim(),
            price_adjustment: Number(v.price_adjustment || 0),
            stock: v.stock !== "" ? Number(v.stock) : null,
          })),
      };

      const url = isEdit
        ? `/api/dashboard/products/${initialProduct!.id}`
        : "/api/dashboard/products";
      const method = isEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Impossible d'enregistrer le produit");
        return;
      }

      toast.success(isEdit ? "Produit modifié !" : "Produit ajouté !");
      router.push("/dashboard/products");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Button variant="outline" size="icon" asChild className="h-9 w-9">
            <Link href="/dashboard/products">
              <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Button>
          <h1 className="text-lg sm:text-2xl font-extrabold text-[#16192C]">
            {isEdit ? "Modifier le produit" : "Nouveau produit"}
          </h1>
        </div>

        <Button type="submit" disabled={saving} className="rounded-xl">
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Enregistrer
        </Button>
      </div>

      {/* Photos (En haut sur mobile pour ajout rapide + Studio d'amélioration photo !) */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
          <CardTitle className="text-sm sm:text-base">
            Photos du produit ({images.length}/5)
          </CardTitle>
          {images.length > 0 && (
            <button
              type="button"
              onClick={() => setEnhancingIdx(0)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2EEFF] px-3 py-1 text-[11px] font-extrabold text-[#5B3CF5] transition-colors hover:bg-[#E7E0FF] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Studio Photo Pro</span>
            </button>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
            {images.map((url, idx) => (
              <div
                key={`${url}-${idx}`}
                className="group relative aspect-square overflow-hidden rounded-2xl border bg-muted"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt={`Photo ${idx + 1}`}
                  className="h-full w-full object-cover"
                />

                {/* Top-start: Main photo badge or Promote to main button */}
                {idx === 0 ? (
                  <span className="absolute start-1.5 top-1.5 inline-flex items-center gap-0.5 rounded-full bg-[#121526]/80 px-2 py-0.5 text-[9.5px] font-extrabold text-amber-300 backdrop-blur-xs">
                    <Star className="h-2.5 w-2.5 fill-current" />
                    Principale
                  </span>
                ) : (
                  <button
                    type="button"
                    title="Définir comme photo principale"
                    onClick={() =>
                      setImages((prev) => {
                        const copy = [...prev];
                        const [picked] = copy.splice(idx, 1);
                        return [picked, ...copy];
                      })
                    }
                    className="absolute start-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white/85 backdrop-blur-xs transition-colors hover:bg-amber-400 hover:text-black cursor-pointer"
                  >
                    <Star className="h-3 w-3" />
                  </button>
                )}

                {/* Top-end: Delete photo */}
                <button
                  type="button"
                  onClick={() =>
                    setImages((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="absolute end-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>

                {/* Bottom: 1-Click Enhance Photo Studio Trigger */}
                <button
                  type="button"
                  onClick={() => setEnhancingIdx(idx)}
                  className="absolute inset-x-1.5 bottom-1.5 flex h-7 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#5B3CF5]/95 to-[#7C3AED]/95 px-2 text-[10.5px] font-extrabold text-white shadow-md backdrop-blur-sm transition-transform hover:brightness-110 active:scale-95 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 shrink-0" />
                  <span>Améliorer</span>
                </button>
              </div>
            ))}

            {images.length < 5 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-[#5B3CF5]/35 bg-[#F6F4FF] text-xs font-bold text-[#5B3CF5] hover:border-[#5B3CF5]">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
                <span>Importer photo</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageUpload}
                />
              </label>
            )}
          </div>
          <p className="mt-2.5 text-[11px] text-muted-foreground">
            ✨ Importez jusqu&apos;à 5 photos et cliquez sur{" "}
            <strong className="text-[#5B3CF5]">Améliorer</strong> pour ajuster
            la lumière, la netteté HD, les couleurs et le cadrage studio
            directement dans l&apos;application.
          </p>
        </CardContent>
      </Card>

      {/* Studio Photo Modal */}
      <PhotoEnhancerModal
        imageUrl={enhancingIdx !== null ? images[enhancingIdx] || null : null}
        defaultWatermark={storeName}
        storeUniverse={storeUniverse}
        storePrimaryColor={storePrimaryColor}
        productCategoryName={
          categories.find((c) => c.id === categoryId)?.name || null
        }
        productName={name}
        productPrice={price ? Number(price) : undefined}
        productComparePrice={compareAtPrice ? Number(compareAtPrice) : null}
        productBadge={badgeText.trim() || null}
        onClose={() => setEnhancingIdx(null)}
        onSaved={(newUrl) => {
          if (enhancingIdx === null) return;
          setImages((prev) =>
            prev.map((u, i) => (i === enhancingIdx ? newUrl : u))
          );
          setEnhancingIdx(null);
        }}
      />

      {/* Informations essentielles côte à côte (2 colonnes compactes dès le mobile !) */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm sm:text-base">
            Informations & Prix (DT)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="space-y-1 sm:col-span-7">
              <Label htmlFor="name" className="text-xs">
                Nom du produit *
              </Label>
              <Input
                id="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex : Robe d'été, Sac à main..."
                className="h-11 rounded-xl"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:col-span-5">
              <div className="space-y-1">
                <Label htmlFor="price" className="text-xs">
                  Prix (DT) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="89.00"
                  className="h-11 rounded-xl"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="compare" className="text-xs">
                  Ancien prix
                </Label>
                <Input
                  id="compare"
                  type="number"
                  step="0.01"
                  min="0"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  placeholder="110.00"
                  className="h-11 rounded-xl"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="description" className="text-xs">
              Description
            </Label>
            <Textarea
              id="description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Détails, matières, dimensions..."
              className="min-h-[68px] rounded-xl"
            />
          </div>

          {/* Catégorie + Stock côte à côte */}
          <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Catégorie</Label>
              <div className="flex gap-2">
                <Select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="h-10 rounded-xl"
                >
                  <option value="">Sans catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex gap-1.5">
                <Input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="Nouvelle catégorie..."
                  className="h-9 rounded-xl text-xs"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={addingCat || !newCategoryName.trim()}
                  onClick={handleAddCategory}
                  className="h-9 rounded-xl px-3"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex flex-col justify-between rounded-xl border p-2.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="trackStock" className="text-xs cursor-pointer">
                    Gérer stock
                  </Label>
                  <Switch
                    id="trackStock"
                    checked={trackStock}
                    onCheckedChange={setTrackStock}
                    className="scale-90"
                  />
                </div>
                {trackStock ? (
                  <Input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="mt-2 h-8 rounded-lg text-xs"
                    placeholder="Qté"
                  />
                ) : (
                  <span className="mt-2 text-[11px] text-muted-foreground">
                    Stock illimité
                  </span>
                )}
              </div>

              <div className="flex flex-col justify-between rounded-xl border p-2.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="isActive" className="text-xs cursor-pointer">
                    En ligne
                  </Label>
                  <Switch
                    id="isActive"
                    checked={isActive}
                    onCheckedChange={setIsActive}
                    className="scale-90"
                  />
                </div>
                <span className="mt-2 text-[11px] text-muted-foreground">
                  {isActive ? "Visible" : "Masqué"}
                </span>
              </div>
            </div>
          </div>

          {/* Badge produit personnalisé & Mise en avant Hero */}
          <div className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-12">
            <div className="space-y-1.5 sm:col-span-8">
              <Label className="text-xs font-bold">
                Badge affiché sur la carte produit (personnalisable)
              </Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setBadgeText("")}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                    !badgeText
                      ? "border-[#121526] bg-[#121526] text-white"
                      : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  Auto / Standard
                </button>
                {PRODUCT_BADGE_PRESETS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBadgeText(b.fr)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-extrabold transition-all cursor-pointer ${
                      badgeText === b.fr
                        ? "ring-2 ring-[#5B3CF5]"
                        : "opacity-85 hover:opacity-100"
                    }`}
                    style={{ background: b.bg, color: b.text }}
                  >
                    {b.fr}
                  </button>
                ))}
              </div>
              <Input
                value={badgeText}
                onChange={(e) => setBadgeText(e.target.value)}
                placeholder="Ou écrivez votre propre badge (ex: -30% Aujourd'hui, Pack VIP...)"
                className="h-9 rounded-xl text-xs"
              />
            </div>

            <div className="flex flex-col justify-between rounded-xl border bg-[#FAF9FF] p-3 sm:col-span-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="isFeatured" className="text-xs font-extrabold text-[#121526] cursor-pointer">
                  ★ Produit Vedette (Hero)
                </Label>
                <Switch
                  id="isFeatured"
                  checked={isFeatured}
                  onCheckedChange={setIsFeatured}
                  className="scale-90"
                />
              </div>
              <span className="mt-1.5 text-[11px] text-slate-500">
                {isFeatured
                  ? "Affiché en priorité dans la grande bannière Hero de votre boutique"
                  : "Activer pour mettre ce produit en vedette en haut de la boutique"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Options avancées pliables : Variantes (Taille/Couleur) & Traduction Arabe */}
      <Card>
        <button
          type="button"
          onClick={() => setShowAdvanced((v) => !v)}
          className="flex w-full items-center justify-between p-4 text-start text-sm font-bold text-foreground cursor-pointer"
        >
          <span>
            Variantes (Taille / Couleur) & Traduction Arabe (optionnel)
          </span>
          {showAdvanced ? (
            <ChevronUp className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          )}
        </button>

        {showAdvanced && (
          <CardContent className="space-y-4 border-t pt-4">
            {/* Variantes */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-bold">
                  Variantes (Taille, Pointure, Couleur...)
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      {
                        name: "Taille",
                        value: "",
                        price_adjustment: "0",
                        stock: "",
                      },
                    ])
                  }
                  className="h-8 rounded-xl text-xs"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter option
                </Button>
              </div>

              {variants.map((v, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 rounded-xl border bg-muted/20 p-2.5"
                >
                  <Input
                    value={v.name}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Taille"
                    className="col-span-4 h-9 text-xs"
                  />
                  <Input
                    value={v.value}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, value: e.target.value } : item
                        )
                      )
                    }
                    placeholder="M, L, XL..."
                    className="col-span-4 h-9 text-xs"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    value={v.price_adjustment}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((item, i) =>
                          i === idx
                            ? { ...item, price_adjustment: e.target.value }
                            : item
                        )
                      )
                    }
                    placeholder="+0 DT"
                    className="col-span-3 h-9 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setVariants((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="col-span-1 flex items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Traduction Arabe */}
            <div className="grid grid-cols-1 gap-3 border-t pt-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="nameAr" className="text-xs">
                  Nom en Arabe (optionnel)
                </Label>
                <Input
                  id="nameAr"
                  dir="rtl"
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="اسم المنتج بالعربية"
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="descriptionAr" className="text-xs">
                  Description en Arabe (optionnel)
                </Label>
                <Input
                  id="descriptionAr"
                  dir="rtl"
                  value={descriptionAr}
                  onChange={(e) => setDescriptionAr(e.target.value)}
                  placeholder="وصف قصير بالعربية"
                  className="h-10 rounded-xl"
                />
              </div>
            </div>
          </CardContent>
        )}
      </Card>
    </form>
  );
}
