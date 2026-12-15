"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Crown, Plus, Tag, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice, formatShortDate } from "@/lib/utils";
import type { PromoCode, Store } from "@/types/database";

export function PromosManager({
  store,
  initialPromos,
}: {
  store: Store;
  initialPromos: PromoCode[];
}) {
  const t = useTranslations("dashboard");
  const [promos, setPromos] = useState<PromoCode[]>(initialPromos);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percentage" | "fixed">(
    "percentage"
  );
  const [discountValue, setDiscountValue] = useState("10");
  const [expiresAt, setExpiresAt] = useState("");
  const [maxUses, setMaxUses] = useState("");
  const [saving, setSaving] = useState(false);

  if (store.plan !== "pro") {
    return (
      <div className="mx-auto max-w-xl py-8">
        <Card className="boutiki-pro-gradient border-0 p-8 text-center text-white shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
            <Crown className="h-7 w-7 text-amber-300" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold">{t("promosTitle")}</h1>
          <p className="mt-2 text-sm text-white/85">{t("promosProOnly")}</p>
          <Button
            size="lg"
            asChild
            className="mt-6 rounded-2xl bg-white text-[#5B3CF5] hover:bg-white/90"
          >
            <Link href="/dashboard/subscription">{t("upgradeToPro")}</Link>
          </Button>
        </Card>
      </div>
    );
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discount_type: discountType,
          discount_value: Number(discountValue),
          expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
          max_uses: maxUses ? Number(maxUses) : null,
          is_active: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur création code promo");
        return;
      }
      setPromos((prev) => [data.promo, ...prev]);
      setCode("");
      toast.success("Code promo créé !");
    } finally {
      setSaving(false);
    }
  }

  async function togglePromo(promo: PromoCode) {
    const next = !promo.is_active;
    setPromos((prev) =>
      prev.map((p) => (p.id === promo.id ? { ...p, is_active: next } : p))
    );
    await fetch(`/api/dashboard/promos/${promo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_active: next }),
    });
  }

  async function deletePromo(id: string) {
    await fetch(`/api/dashboard/promos/${id}`, { method: "DELETE" });
    setPromos((prev) => prev.filter((p) => p.id !== id));
    toast.success("Code promo supprimé");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16192C]">
          {t("promosTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          Créez des codes promotionnels pour vos campagnes Instagram & Facebook.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Créer un code promo</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="space-y-1.5">
              <Label>Code *</Label>
              <Input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="RAMADAN15"
                className="uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select
                value={discountType}
                onChange={(e) =>
                  setDiscountType(e.target.value as "percentage" | "fixed")
                }
              >
                <option value="percentage">Pourcentage (%)</option>
                <option value="fixed">Montant fixe (DT)</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Valeur *</Label>
              <Input
                type="number"
                step="0.01"
                min="0.1"
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Date d&apos;expiration</Label>
              <Input
                type="date"
                value={expiresAt}
                onChange={(e) => setExpiresAt(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Utilisations max</Label>
              <Input
                type="number"
                min="1"
                value={maxUses}
                onChange={(e) => setMaxUses(e.target.value)}
                placeholder="Illimité"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-5">
              <Button type="submit" disabled={saving} className="rounded-xl">
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Ajouter le code
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
        {promos.map((promo) => (
          <Card key={promo.id} className="flex flex-col justify-between p-3.5 sm:p-5">
            <div>
              <div className="flex items-start justify-between gap-1.5">
                <div className="inline-flex max-w-full items-center gap-1 rounded-lg bg-secondary px-2 py-1 font-mono text-[11px] font-extrabold text-[#4C2DE0] sm:rounded-xl sm:px-3 sm:py-1.5 sm:text-sm">
                  <Tag className="h-3 w-3 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">{promo.code}</span>
                </div>
                <Switch
                  checked={promo.is_active}
                  onCheckedChange={() => togglePromo(promo)}
                  className="scale-90 sm:scale-100"
                />
              </div>

              <p className="mt-2.5 text-lg font-extrabold text-[#16192C] sm:mt-3 sm:text-xl">
                {promo.discount_type === "percentage"
                  ? `-${promo.discount_value}%`
                  : `-${formatPrice(promo.discount_value)}`}
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground sm:text-xs">
                {promo.uses_count}
                {promo.max_uses ? ` / ${promo.max_uses}` : ""} util.
                {promo.expires_at
                  ? ` • ${formatShortDate(promo.expires_at)}`
                  : ""}
              </p>
            </div>

            <div className="mt-3 flex justify-end border-t pt-2 sm:mt-4 sm:pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => deletePromo(promo.id)}
                className="h-8 px-2 text-xs text-rose-600 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Supprimer</span>
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
