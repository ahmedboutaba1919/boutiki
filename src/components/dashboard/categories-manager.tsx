"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import {
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Crown,
  Gem,
  Flame,
  Gift,
  Heart,
  ShoppingBag,
  Watch,
  Shirt,
  Coffee,
  Smartphone,
  Home,
  Baby,
  Leaf,
  Star,
  Tag,
  Loader2,
  Layers,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CATEGORY_ICON_OPTIONS,
  STORE_UNIVERSE_PRESETS,
  getStoreUniverse,
} from "@/lib/constants";
import type { Category, Product, Store } from "@/types/database";

export function RenderCategoryIcon({
  icon,
  className = "h-4.5 w-4.5",
}: {
  icon?: string | null;
  className?: string;
}) {
  switch (icon) {
    case "crown":
      return <Crown className={className} />;
    case "gem":
      return <Gem className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "gift":
      return <Gift className={className} />;
    case "heart":
      return <Heart className={className} />;
    case "shopping":
      return <ShoppingBag className={className} />;
    case "watch":
      return <Watch className={className} />;
    case "shirt":
      return <Shirt className={className} />;
    case "coffee":
      return <Coffee className={className} />;
    case "smartphone":
      return <Smartphone className={className} />;
    case "home":
      return <Home className={className} />;
    case "baby":
      return <Baby className={className} />;
    case "leaf":
      return <Leaf className={className} />;
    case "star":
      return <Star className={className} />;
    case "tag":
      return <Tag className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

interface CategoriesManagerProps {
  store: Store;
  initialCategories: Category[];
  products?: Product[];
  onCategoriesChange?: (categories: Category[]) => void;
  compact?: boolean;
}

export function CategoriesManager({
  store,
  initialCategories,
  products = [],
  onCategoriesChange,
  compact = false,
}: CategoriesManagerProps) {
  const locale = useLocale();
  const isAr = locale === "ar";
  const router = useRouter();

  const currentUni = getStoreUniverse(
    store.theme_universe,
    store.name,
    store.primary_color
  );

  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [selectedSectorId, setSelectedSectorId] = useState<string>(
    currentUni.id
  );

  // New Category Form
  const [newName, setNewName] = useState("");
  const [newNameAr, setNewNameAr] = useState("");
  const [newIcon, setNewIcon] = useState("sparkles");
  const [adding, setAdding] = useState(false);
  const [importingPack, setImportingPack] = useState(false);

  // Editing existing category
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editNameAr, setEditNameAr] = useState("");
  const [editIcon, setEditIcon] = useState("sparkles");
  const [savingEdit, setSavingEdit] = useState(false);

  function syncCategories(next: Category[]) {
    setCategories(next);
    onCategoriesChange?.(next);
  }

  const productCountByCat = new Map<string, number>();
  for (const p of products) {
    if (p.category_id) {
      productCountByCat.set(
        p.category_id,
        (productCountByCat.get(p.category_id) || 0) + 1
      );
    }
  }

  const activeSector =
    STORE_UNIVERSE_PRESETS.find((u) => u.id === selectedSectorId) || currentUni;

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Veuillez saisir le nom de la catégorie");
      return;
    }
    setAdding(true);
    try {
      const res = await fetch("/api/dashboard/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName.trim(),
          name_ar: newNameAr.trim() || null,
          icon: newIcon,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'ajout");
        return;
      }
      const next = [...categories, data.category];
      syncCategories(next);
      setNewName("");
      setNewNameAr("");
      toast.success("Catégorie ajoutée à votre boutique !");
      router.refresh();
    } finally {
      setAdding(false);
    }
  }

  async function handleQuickToggleSuggested(item: {
    fr: string;
    ar: string;
    icon: string;
  }) {
    const existing = categories.find(
      (c) => c.name.trim().toLowerCase() === item.fr.trim().toLowerCase()
    );
    if (existing) {
      // Remove if already present
      await handleDeleteCategory(existing, true);
      return;
    }

    setAdding(true);
    try {
      const res = await fetch("/api/dashboard/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.fr,
          name_ar: item.ar,
          icon: item.icon,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur");
        return;
      }
      const next = [...categories, data.category];
      syncCategories(next);
      toast.success(`Catégorie « ${item.fr} » activée !`);
      router.refresh();
    } finally {
      setAdding(false);
    }
  }

  async function handleImportSectorPack(replaceExisting: boolean) {
    setImportingPack(true);
    try {
      const res = await fetch("/api/dashboard/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replaceExisting,
          categories: activeSector.defaultCategories.map((c) => ({
            name: c.fr,
            name_ar: c.ar,
            icon: c.icon,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'importation");
        return;
      }
      syncCategories(data.categories || []);
      toast.success(
        `Catégories du secteur « ${activeSector.sectorFr} » appliquées !`
      );
      router.refresh();
    } finally {
      setImportingPack(false);
    }
  }

  function startEdit(cat: Category) {
    setEditingId(cat.id);
    setEditName(cat.name);
    setEditNameAr(cat.name_ar || "");
    setEditIcon(cat.icon || "sparkles");
  }

  async function handleSaveEdit(catId: string) {
    if (!editName.trim()) return;
    setSavingEdit(true);
    try {
      const res = await fetch(`/api/dashboard/categories/${catId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          name_ar: editNameAr.trim() || null,
          icon: editIcon,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur modification");
        return;
      }
      const next = categories.map((c) => (c.id === catId ? data.category : c));
      syncCategories(next);
      setEditingId(null);
      toast.success("Catégorie mise à jour !");
      router.refresh();
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleDeleteCategory(cat: Category, skipConfirm = false) {
    if (
      !skipConfirm &&
      !confirm(`Supprimer la catégorie « ${cat.name} » de votre boutique ?`)
    ) {
      return;
    }
    const res = await fetch(`/api/dashboard/categories/${cat.id}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      toast.error("Erreur lors de la suppression");
      return;
    }
    const next = categories.filter((c) => c.id !== cat.id);
    syncCategories(next);
    toast.success(`Catégorie « ${cat.name} » retirée`);
    router.refresh();
  }

  async function handleMove(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= categories.length) return;
    const reordered = [...categories];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const updated = reordered.map((c, idx) => ({ ...c, sort_order: idx + 1 }));
    syncCategories(updated);

    await fetch("/api/dashboard/categories", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: updated.map((c) => c.id) }),
    });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {!compact && (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#121526] sm:text-2xl">
              {isAr
                ? "تصنيفات متجري الخاصة"
                : "Mes Catégories Personnalisées"}
            </h1>
            <p className="text-xs text-slate-500 sm:text-sm">
              {isAr
                ? "اختر تصنيفاتك الخاصة، أضف تصنيفات جديدة ورتّبها كما تريد في متجرك."
                : "Choisissez vos propres catégories, créez-en sur mesure avec icônes bilingues (FR/AR) et organisez l'ordre d'affichage dans votre boutique."}
            </p>
          </div>
          <span className="inline-flex items-center gap-2 self-start rounded-full bg-[#F2EEFF] px-3.5 py-1.5 text-xs font-extrabold text-[#5B3CF5]">
            <Layers className="h-3.5 w-3.5" />
            <span>
              {categories.length}{" "}
              {isAr ? "تصنيفات نشطة" : "catégorie(s) active(s)"}
            </span>
          </span>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* LEFT: CHOOSE FROM SECTOR SUGGESTIONS OR CREATE CUSTOM CATEGORY */}
        <div className="space-y-5 lg:col-span-6">
          {/* 1. Create 100% Custom Category */}
          <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-extrabold text-[#121526] sm:text-base">
                <Plus className="h-4 w-4 text-[#5B3CF5]" />
                <span>
                  {isAr
                    ? "إضافة تصنيف جديد خاص بك"
                    : "Créer une catégorie sur mesure"}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateCategory} className="space-y-3.5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs font-bold">
                      Nom (Français) *
                    </Label>
                    <Input
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="Ex : Coffrets VIP, Parfums Oud..."
                      className="h-10 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs font-bold">
                      Nom (Arabe - optionnel)
                    </Label>
                    <Input
                      dir="rtl"
                      value={newNameAr}
                      onChange={(e) => setNewNameAr(e.target.value)}
                      placeholder="مثال: عطور فاخرة، علب هدايا..."
                      className="h-10 rounded-xl text-xs sm:text-sm"
                    />
                  </div>
                </div>

                {/* Icon Picker */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-bold">
                    Icône de la catégorie dans la boutique
                  </Label>
                  <div className="grid grid-cols-8 gap-1.5">
                    {CATEGORY_ICON_OPTIONS.map((opt) => {
                      const active = newIcon === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          title={isAr ? opt.labelAr : opt.labelFr}
                          onClick={() => setNewIcon(opt.id)}
                          className={`flex h-9 items-center justify-center rounded-xl border transition-all cursor-pointer ${
                            active
                              ? "border-[#5B3CF5] bg-[#F2EEFF] text-[#5B3CF5] ring-2 ring-[#5B3CF5]/25"
                              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          <RenderCategoryIcon
                            icon={opt.id}
                            className="h-4 w-4"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={adding}
                  className="boutiki-pro-gradient h-10 w-full rounded-xl border-0 text-xs font-extrabold text-white sm:text-sm"
                >
                  {adding ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>
                    {isAr
                      ? "إضافة التصنيف لمتجري"
                      : "Ajouter cette catégorie à ma boutique"}
                  </span>
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* 2. Ready-to-click Category Suggestions by Sector */}
          <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-sm font-extrabold text-[#121526] sm:text-base">
                <Wand2 className="h-4 w-4 text-[#5B3CF5]" />
                <span>
                  {isAr
                    ? "اختر من التصنيفات المقترحة حسب مجالك"
                    : "Choisir parmi les catégories par secteur (1 clic)"}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5">
              {/* Sector selector pills */}
              <div className="flex flex-wrap gap-1.5">
                {STORE_UNIVERSE_PRESETS.map((uni) => {
                  const active = selectedSectorId === uni.id;
                  return (
                    <button
                      key={uni.id}
                      type="button"
                      onClick={() => setSelectedSectorId(uni.id)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all cursor-pointer ${
                        active
                          ? "border-[#121526] bg-[#121526] text-white shadow-2xs"
                          : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {isAr ? uni.sectorAr : uni.sectorFr}
                    </button>
                  );
                })}
              </div>

              {/* Clickable category chips for the selected sector */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3">
                <p className="mb-2 text-[11px] font-bold text-slate-600">
                  {isAr
                    ? "اضغط على أي تصنيف لتفعيله أو إزالته من متجرك:"
                    : "Cliquez sur une catégorie pour l'activer ou la retirer de votre boutique :"}
                </p>
                <div className="flex flex-wrap gap-2">
                  {activeSector.defaultCategories.map((item) => {
                    const isSelected = categories.some(
                      (c) =>
                        c.name.trim().toLowerCase() ===
                        item.fr.trim().toLowerCase()
                    );
                    return (
                      <button
                        key={item.fr}
                        type="button"
                        disabled={adding}
                        onClick={() => handleQuickToggleSuggested(item)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-extrabold transition-all cursor-pointer ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-50 text-emerald-800 shadow-2xs"
                            : "border-slate-200 bg-white text-slate-700 hover:border-[#5B3CF5]/40 hover:bg-[#F7F5FF]"
                        }`}
                      >
                        <RenderCategoryIcon
                          icon={item.icon}
                          className="h-3.5 w-3.5"
                        />
                        <span>{item.fr}</span>
                        <span className="text-[10px] opacity-65">
                          ({item.ar})
                        </span>
                        {isSelected ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-[#5B3CF5]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-200/70 pt-3">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={importingPack}
                    onClick={() => handleImportSectorPack(false)}
                    className="h-8 rounded-xl text-[11px] font-bold"
                  >
                    {importingPack ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Plus className="h-3.5 w-3.5 text-[#5B3CF5]" />
                    )}
                    <span>Ajouter tout ce pack</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={importingPack}
                    onClick={() => handleImportSectorPack(true)}
                    className="h-8 rounded-xl text-[11px] font-bold text-amber-700 hover:text-amber-800"
                  >
                    <span>Remplacer mes catégories par ce pack</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* RIGHT: ACTIVE CATEGORIES IN THIS STORE (EDIT, REORDER, DELETE) */}
        <div className="lg:col-span-6">
          <Card className="rounded-2xl border-slate-200/90 shadow-2xs">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-extrabold text-[#121526] sm:text-base">
                  {isAr
                    ? `التصنيفات المعروضة في متجرك (${categories.length})`
                    : `Catégories affichées dans votre boutique (${categories.length})`}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {categories.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center">
                  <Layers className="mx-auto h-8 w-8 text-slate-400" />
                  <p className="mt-2 text-xs font-extrabold text-slate-800 sm:text-sm">
                    Aucune catégorie personnalisée enregistrée
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    Cliquez sur les suggestions à gauche ou créez vos propres
                    catégories pour remplacer les catégories par défaut.
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => handleImportSectorPack(false)}
                    disabled={importingPack}
                    className="mt-3 rounded-xl text-xs font-bold"
                  >
                    <Wand2 className="h-3.5 w-3.5" />
                    Activer les catégories de mon secteur
                  </Button>
                </div>
              ) : (
                categories.map((cat, idx) => {
                  const isEditing = editingId === cat.id;
                  const count = productCountByCat.get(cat.id) || 0;

                  if (isEditing) {
                    return (
                      <div
                        key={cat.id}
                        className="space-y-2.5 rounded-2xl border-2 border-[#5B3CF5] bg-[#FAF9FF] p-3"
                      >
                        <div className="grid gap-2 sm:grid-cols-2">
                          <Input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Nom FR"
                            className="h-9 rounded-xl bg-white text-xs"
                          />
                          <Input
                            dir="rtl"
                            value={editNameAr}
                            onChange={(e) => setEditNameAr(e.target.value)}
                            placeholder="الاسم بالعربية"
                            className="h-9 rounded-xl bg-white text-xs"
                          />
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {CATEGORY_ICON_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setEditIcon(opt.id)}
                              className={`flex h-7 w-7 items-center justify-center rounded-lg border cursor-pointer ${
                                editIcon === opt.id
                                  ? "border-[#5B3CF5] bg-[#5B3CF5] text-white"
                                  : "border-slate-200 bg-white text-slate-600"
                              }`}
                            >
                              <RenderCategoryIcon
                                icon={opt.id}
                                className="h-3.5 w-3.5"
                              />
                            </button>
                          ))}
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setEditingId(null)}
                            className="h-8 rounded-xl text-xs"
                          >
                            <X className="h-3.5 w-3.5" />
                            Annuler
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            disabled={savingEdit}
                            onClick={() => handleSaveEdit(cat.id)}
                            className="h-8 rounded-xl text-xs"
                          >
                            {savingEdit ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Check className="h-3.5 w-3.5" />
                            )}
                            Enregistrer
                          </Button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={cat.id}
                      className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-2xs transition-colors hover:border-[#5B3CF5]/30"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
                          style={{
                            backgroundColor: store.primary_color || "#5B3CF5",
                          }}
                        >
                          <RenderCategoryIcon
                            icon={cat.icon}
                            className="h-4.5 w-4.5"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="truncate text-xs font-extrabold text-[#121526] sm:text-sm">
                              {cat.name}
                            </p>
                            {cat.name_ar && (
                              <span className="truncate text-[11px] font-semibold text-slate-500">
                                • {cat.name_ar}
                              </span>
                            )}
                          </div>
                          <p className="text-[10.5px] font-medium text-slate-400">
                            {count} produit{count > 1 ? "s" : ""} • Ordre #{idx + 1}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => handleMove(idx, -1)}
                          title="Monter"
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === categories.length - 1}
                          onClick={() => handleMove(idx, 1)}
                          title="Descendre"
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          title="Modifier"
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-slate-200 text-[#5B3CF5] hover:bg-[#F2EEFF] cursor-pointer"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat)}
                          title="Supprimer"
                          className="flex h-7.5 w-7.5 items-center justify-center rounded-lg border border-rose-100 text-rose-500 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
