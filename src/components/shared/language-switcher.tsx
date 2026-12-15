"use client";

import { useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
  dark?: boolean;
}

export function LanguageSwitcher({
  className,
  compact = false,
  dark = false,
}: LanguageSwitcherProps) {
  const locale = useLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function switchLocale(nextLocale: "fr" | "ar") {
    if (nextLocale === locale || isPending) return;
    await fetch("/api/locale", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ locale: nextLocale }),
    });
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <div
      role="group"
      aria-label="Language switcher"
      className={cn(
        "inline-flex items-center rounded-full border p-0.5 text-xs font-bold transition-opacity",
        dark
          ? "border-white/15 bg-white/10"
          : "border-border bg-white shadow-2xs",
        isPending && "opacity-60",
        className
      )}
    >
      <button
        type="button"
        onClick={() => switchLocale("fr")}
        className={cn(
          "rounded-full transition-all cursor-pointer",
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1",
          locale === "fr"
            ? "bg-[#5B3CF5] text-white shadow-xs"
            : dark
              ? "text-white/75 hover:text-white"
              : "text-muted-foreground hover:text-foreground"
        )}
      >
        FR
      </button>
      <button
        type="button"
        onClick={() => switchLocale("ar")}
        className={cn(
          "rounded-full transition-all cursor-pointer",
          compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1",
          locale === "ar"
            ? "bg-[#5B3CF5] text-white shadow-xs"
            : dark
              ? "text-white/75 hover:text-white"
              : "text-muted-foreground hover:text-foreground"
        )}
      >
        AR
      </button>
    </div>
  );
}
