"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Crown,
  Check,
  Building2,
  Smartphone,
  Banknote,
  Loader2,
  Clock,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { siteConfig } from "@/config/site";
import { formatShortDate, getSubscriptionStatus } from "@/lib/utils";
import type { PaymentMethod, Store, UpgradeRequest } from "@/types/database";

export function SubscriptionManager({
  store,
  initialRequests,
}: {
  store: Store;
  initialRequests: UpgradeRequest[];
}) {
  const t = useTranslations("dashboard");
  const sub = getSubscriptionStatus(store);
  const [requests, setRequests] = useState<UpgradeRequest[]>(initialRequests);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [method, setMethod] = useState<PaymentMethod>("d17");
  const [phone, setPhone] = useState(
    store.whatsapp_number?.replace(/^216/, "") || ""
  );
  const [referenceNote, setReferenceNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmitRequest(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/dashboard/upgrade", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_method: method,
          phone,
          reference_note: referenceNote,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Erreur lors de l'envoi");
        return;
      }
      setRequests((prev) => [data.request, ...prev]);
      setDialogOpen(false);
      setReferenceNote("");
      toast.success(
        "Demande envoyée ! Votre compte Pro sera activé après vérification."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#16192C]">
          {t("subscriptionTitle")}
        </h1>
        <p className="text-sm text-muted-foreground">
          Paiement simple sans carte bancaire : Virement, D17 ou Espèces.
        </p>
      </div>

      {/* Current plan card (15-day trial or Pro subscription) */}
      <Card
        className={
          sub.isPro
            ? "boutiki-pro-gradient border-0 text-white shadow-lg"
            : sub.isExpired
              ? "border-rose-300 bg-rose-50"
              : "border-[#5B3CF5]/25 bg-[#F8F6FF]"
        }
      >
        <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2">
              <Crown
                className={`h-5 w-5 ${
                  sub.isPro
                    ? "text-amber-300"
                    : sub.isExpired
                      ? "text-rose-600"
                      : "text-[#5B3CF5]"
                }`}
              />
              <span className="text-xs font-bold uppercase tracking-wider opacity-85">
                {sub.isPro
                  ? "Abonnement actif"
                  : sub.isExpired
                    ? "Essai expiré"
                    : "Essai gratuit 15 jours"}
              </span>
            </div>
            <h2 className="text-xl font-extrabold sm:text-2xl">
              {sub.isPro
                ? "Plan Pro — 25 DT / mois"
                : sub.isExpired
                  ? "Essai gratuit de 15 jours terminé"
                  : `Essai gratuit (${sub.daysLeft} jour${sub.daysLeft > 1 ? "s" : ""} restant${sub.daysLeft > 1 ? "s" : ""})`}
            </h2>
            {sub.endDateIso && (
              <p
                className={`text-xs ${
                  sub.isPro ? "text-white/85" : "text-muted-foreground"
                }`}
              >
                {sub.isExpired ? "Expiré le " : "Valable jusqu'au "}
                {formatShortDate(sub.endDateIso)}
              </p>
            )}
          </div>

          <Button
            size="lg"
            onClick={() => setDialogOpen(true)}
            className={
              sub.isPro
                ? "rounded-2xl bg-white text-[#5B3CF5] hover:bg-white/90"
                : "rounded-2xl"
            }
          >
            <Crown className="h-4 w-4" />
            {sub.isPro ? "Renouveler mon Pro" : t("upgradeToPro")}
          </Button>
        </CardContent>
      </Card>

      {/* Feature comparison: 2 side-by-side compact cards on mobile! */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
        <Card className="p-3.5 sm:p-6">
          <h3 className="text-sm font-extrabold sm:text-lg">
            Essai — 15 jours (0 DT)
          </h3>
          <ul className="mt-3 space-y-2 text-[11px] text-muted-foreground sm:mt-4 sm:space-y-2.5 sm:text-sm">
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
              <span>15 jours gratuits à l&apos;inscription</span>
            </li>
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
              <span>Jusqu&apos;à 10 produits actifs</span>
            </li>
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 sm:h-4 sm:w-4" />
              <span>Commandes WhatsApp + 24 gouvernorats</span>
            </li>
          </ul>
        </Card>

        <Card className="border-2 border-[#5B3CF5]/40 bg-[#FAF8FF] p-3.5 sm:p-6">
          <h3 className="text-sm font-extrabold text-[#4C2DE0] sm:text-lg">
            Pro — 25 DT / mois
          </h3>
          <ul className="mt-3 space-y-2 text-[11px] text-foreground sm:mt-4 sm:space-y-2.5 sm:text-sm">
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B3CF5] sm:h-4 sm:w-4" />
              <span>Boutique active après les 15 jours</span>
            </li>
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B3CF5] sm:h-4 sm:w-4" />
              <span>Produits illimités</span>
            </li>
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B3CF5] sm:h-4 sm:w-4" />
              <span>Codes promo + Export CSV</span>
            </li>
            <li className="flex items-start gap-1.5 sm:gap-2">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5B3CF5] sm:h-4 sm:w-4" />
              <span>Sans badge Boutiki</span>
            </li>
          </ul>
        </Card>
      </div>

      {/* Request History */}
      {requests.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Historique de mes demandes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {requests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-sm"
              >
                <div>
                  <p className="font-bold uppercase">{req.payment_method}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatShortDate(req.created_at)}
                    {req.reference_note ? ` • ${req.reference_note}` : ""}
                  </p>
                </div>
                <Badge
                  variant={
                    req.status === "approved"
                      ? "success"
                      : req.status === "rejected"
                        ? "destructive"
                        : "warning"
                  }
                >
                  {req.status === "pending" && <Clock className="h-3 w-3" />}
                  {req.status === "approved" && (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {req.status === "pending"
                    ? "En attente"
                    : req.status === "approved"
                      ? "Approuvée"
                      : "Refusée"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Upgrade Dialog with Tunisian offline payment instructions */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Passer au Plan Pro (25 DT / mois)</DialogTitle>
            <DialogDescription>
              Effectuez votre règlement via l&apos;un des moyens ci-dessous, puis
              envoyez votre demande pour activation rapide.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitRequest} className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: "d17", label: "D17", icon: Smartphone },
                { key: "virement", label: "Virement", icon: Building2 },
                { key: "cash", label: "Espèces", icon: Banknote },
              ].map((m) => {
                const Icon = m.icon;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setMethod(m.key as PaymentMethod)}
                    className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-3 text-xs font-bold cursor-pointer ${
                      method === m.key
                        ? "border-[#5B3CF5] bg-[#F5F2FF] text-[#4C2DE0]"
                        : "border-border bg-white"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#F5F2FF] p-4 text-xs space-y-1.5 text-[#16192C]">
              {method === "d17" && (
                <>
                  <p className="font-bold">Instructions D17 (La Poste Tunisienne) :</p>
                  <p>
                    Envoyez <strong>25.00 DT</strong> au numéro D17 :{" "}
                    <strong dir="ltr">{siteConfig.paymentInstructions.d17}</strong>
                  </p>
                </>
              )}
              {method === "virement" && (
                <>
                  <p className="font-bold">Instructions Virement Bancaire :</p>
                  <p>Titulaire : {siteConfig.paymentInstructions.accountHolder}</p>
                  <p dir="ltr" className="font-mono font-bold">
                    RIB : {siteConfig.paymentInstructions.rib}
                  </p>
                </>
              )}
              {method === "cash" && (
                <>
                  <p className="font-bold">Paiement en espèces :</p>
                  <p>
                    Notre équipe vous contactera par téléphone/WhatsApp pour
                    convenir du règlement en main propre (25.00 DT/mois).
                  </p>
                </>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Votre numéro de téléphone (+216) *</Label>
              <Input
                required
                dir="ltr"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98 123 456"
              />
            </div>

            <div className="space-y-1.5">
              <Label>Référence de transfert / note</Label>
              <Textarea
                value={referenceNote}
                onChange={(e) => setReferenceNote(e.target.value)}
                placeholder="Ex : Référence D17 #123456 ou date du virement..."
              />
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={submitting}
              className="w-full rounded-2xl"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Envoyer ma demande d'activation Pro"
              )}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
