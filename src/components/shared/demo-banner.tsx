"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Sparkles, X, Store, UserPlus, LogIn } from "lucide-react";

interface DemoBannerProps {
  visible: boolean;
}

export function DemoBanner({ visible }: DemoBannerProps) {
  const [dismissed, setDismissed] = useState(false);
  const t = useTranslations("common");

  if (!visible || dismissed) return null;

  return (
    <div className="no-print bg-[#1B1F3B] text-white text-[11px] sm:text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-1.5 sm:px-4">
        <div className="flex items-center gap-1.5 min-w-0">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-300" />
          <span className="truncate text-white/90">
            Mode local multi-comptes actif (chaque vendeur a sa propre boutique isolée).
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <Link
            href="/artisanat-aschi"
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20 transition-colors"
          >
            <Store className="h-3 w-3" />
            <span className="hidden sm:inline">{t("demoTryStore")}</span>
            <span className="sm:hidden">Démo</span>
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-1 rounded-full bg-[#5B3CF5] px-2.5 py-1 font-semibold hover:bg-[#4C2DE0] transition-colors"
          >
            <UserPlus className="h-3 w-3" />
            <span>Créer compte</span>
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 font-semibold hover:bg-white/20 transition-colors"
          >
            <LogIn className="h-3 w-3" />
            <span className="hidden sm:inline">{t("login")}</span>
          </Link>
          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Fermer"
            className="rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
