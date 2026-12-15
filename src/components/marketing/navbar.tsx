"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Home, Crown, LogIn, Sparkles, Store } from "lucide-react";
import { BoutikiLogo } from "@/components/shared/logo";
import { LanguageSwitcher } from "@/components/shared/language-switcher";
import { Button } from "@/components/ui/button";

export function MarketingNavbar() {
  const t = useTranslations("common");

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/artisanat-aschi", label: t("demoTryStore") },
    { href: "/pricing", label: t("pricing") },
    { href: "/#faq", label: t("faq") },
  ];

  return (
    <>
      {/* Floating Capsule Glass Header on Desktop, Crisp Sticky Glass Bar on Mobile */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/88 backdrop-blur-xl md:top-3 md:border-b-0 md:bg-transparent md:px-4 md:backdrop-blur-none">
        <div className="mx-auto flex h-13.5 max-w-6xl items-center justify-between gap-2 px-3.5 sm:h-15 md:rounded-full md:border md:border-slate-200/85 md:bg-white/88 md:px-5 md:shadow-[0_12px_34px_-10px_rgba(11,14,29,0.08)] md:backdrop-blur-xl">
          <BoutikiLogo href="/" size="sm" className="sm:hidden" />
          <BoutikiLogo href="/" size="md" className="hidden sm:inline-flex" />

          {/* Desktop Navigation Links */}
          <nav className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100/80 hover:text-[#0B0E1D] lg:text-[13.5px]"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-2 md:flex">
            <LanguageSwitcher />
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="rounded-full px-3.5 text-xs font-bold text-[#0B0E1D] lg:text-[13px]"
            >
              <Link href="/login">
                <LogIn className="h-3.5 w-3.5 text-[#5B3CF5]" />
                {t("login")}
              </Link>
            </Button>
            <Button
              size="sm"
              asChild
              className="boutiki-pro-gradient h-9 rounded-full border-0 px-4.5 text-xs font-extrabold text-white lg:text-[13px]"
            >
              <Link href="/register">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {t("register")}
              </Link>
            </Button>
          </div>

          {/* Smartphone Top Bar Actions */}
          <div className="flex shrink-0 items-center gap-1.5 md:hidden">
            <LanguageSwitcher compact />
            <Link
              href="/login"
              className="inline-flex h-8 items-center gap-1 rounded-full border border-slate-200/90 bg-white px-3 text-[11px] font-bold text-[#0B0E1D] shadow-2xs transition-transform active:scale-95"
            >
              <LogIn className="h-3 w-3 shrink-0 text-[#5B3CF5]" />
              <span>{t("login")}</span>
            </Link>
          </div>
        </div>
      </header>

      {/* SMARTPHONE FLOATING BOTTOM DOCK */}
      <nav className="chic-dark-dock fixed inset-x-3 bottom-2 z-40 rounded-2xl p-1 text-white md:hidden">
        <div className="grid grid-cols-4 items-center gap-1">
          <Link
            href="/"
            className="flex flex-col items-center gap-0.5 rounded-xl bg-white/15 py-1.5 text-[9.5px] font-extrabold text-white"
          >
            <Home className="h-3.5 w-3.5 text-[#A794FF]" />
            <span className="max-w-full truncate px-1">{t("home")}</span>
          </Link>

          <Link
            href="/artisanat-aschi"
            className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-semibold text-white/75 hover:text-white"
          >
            <Store className="h-3.5 w-3.5 text-emerald-300" />
            <span className="max-w-full truncate px-1">Démo</span>
          </Link>

          <Link
            href="/#pricing"
            className="flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-semibold text-white/75 hover:text-white"
          >
            <Crown className="h-3.5 w-3.5 text-amber-300" />
            <span className="max-w-full truncate px-1">{t("pricing")}</span>
          </Link>

          <Link
            href="/register"
            className="boutiki-pro-gradient flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[9.5px] font-extrabold text-white shadow-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span className="max-w-full truncate px-1">
              {t("createStoreShort")}
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
