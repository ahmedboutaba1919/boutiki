"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Save, Loader2, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TUNISIA_GOVERNORATES } from "@/lib/constants";
import type { DeliveryMode, DeliveryZone, Store } from "@/types/database";

export function DeliveryManager({
  store,
  initialZones,
}: {
  store: Store;
  initialZones: DeliveryZone[];
}) {
  const t = useTranslations("dashboard");
  const [mode, setMode] = useState<DeliveryMode>(store.delivery_mode);
  const [defaultFee, setDefaultFee] = useState(
    String(store.default_delivery_fee ?? 7)
  );
  const [freeThreshold, setFreeThreshold] = useState(
    store.free_delivery_threshold != null
      ? String(store.free_delivery_threshold)
      : ""
  );

  const [zones, setZones] = useState(
    TUNISIA_GOVERNORATES.map((g) => {
      const existing = initialZones.find((z) => z.governorate === g.code);
      return {
        governorate: g.code,
        ar: g.ar,
        fee: existing ? String(existing.fee) : String(store.default_delivery_fee ?? 7),
        is_active: existing ? existing.is_active : true,
      };
    })
  );

  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/dashboard/delivery", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          delivery_mode: mode,
          default_delivery_fee: Number(defaultFee || 0),
          free_delivery_threshold: freeThreshold ? Number(freeThreshold) : null,
          zones: zones.map((z) => ({
            governorate: z.governorate,
            fee: Number(z.fee || 0),
            is_active: z.is_active,
          })),
        }),
      });

      if (!res.ok) {
        toast.error("Erreur lors de l'enregistrement");
        return;
      }
      toast.success("Paramètres de livraison enregistrés !");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-extrabold text-[#16192C]">
            {t("deliveryTitle")}
          </h1>
          <p className="text-sm text-muted-foreground">
            Configurez vos tarifs de livraison sur les 24 gouvernorats tunisiens.
          </p>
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

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Truck className="h-5 w-5 text-[#5B3CF5]" />
            Mode de tarification
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setMode("fixed")}
              className={`rounded-2xl border-2 p-3 text-start transition-all sm:p-4 cursor-pointer ${
                mode === "fixed"
                  ? "border-[#5B3CF5] bg-[#F5F2FF]"
                  : "border-border bg-white"
              }`}
            >
              <p className="font-bold text-xs sm:text-sm">{t("deliveryFixed")}</p>
              <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground line-clamp-2">
                Tarif unique appliqué partout.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode("by_governorate")}
              className={`rounded-2xl border-2 p-3 text-start transition-all sm:p-4 cursor-pointer ${
                mode === "by_governorate"
                  ? "border-[#5B3CF5] bg-[#F5F2FF]"
                  : "border-border bg-white"
              }`}
            >
              <p className="font-bold text-xs sm:text-sm">{t("deliveryByGov")}</p>
              <p className="mt-1 text-[11px] sm:text-xs text-muted-foreground line-clamp-2">
                Tarif dédié sur les 24 gouvernorats.
              </p>
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Frais de livraison par défaut (DT)</Label>
              <Input
                type="number"
                step="0.5"
                min="0"
                value={defaultFee}
                onChange={(e) => setDefaultFee(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>{t("freeThresholdLabel")}</Label>
              <Input
                type="number"
                step="1"
                min="0"
                value={freeThreshold}
                onChange={(e) => setFreeThreshold(e.target.value)}
                placeholder="Ex : 200 (laisser vide pour désactiver)"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {mode === "by_governorate" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Tarifs par gouvernorat (24 gouvernorats)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
              {zones.map((z, idx) => (
                <div
                  key={z.governorate}
                  className="flex items-center justify-between gap-1.5 rounded-xl border bg-muted/20 p-2.5 sm:rounded-2xl sm:p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs sm:text-sm font-bold text-foreground">
                      {z.governorate}
                    </p>
                    <p className="truncate text-[10px] sm:text-xs text-muted-foreground">
                      {z.ar}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Input
                      type="number"
                      step="0.5"
                      min="0"
                      value={z.fee}
                      onChange={(e) =>
                        setZones((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, fee: e.target.value } : item
                          )
                        )
                      }
                      className="h-8 w-14 px-1.5 text-center text-xs sm:h-9 sm:w-20 sm:text-sm"
                    />
                    <span className="text-[10px] font-bold text-muted-foreground sm:text-xs">
                      DT
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </form>
  );
}
