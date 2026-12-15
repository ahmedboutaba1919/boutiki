"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center p-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-xl font-extrabold text-[#16192C]">
        {t("errorTitle")}
      </h2>
      <p className="mt-1.5 max-w-md text-sm text-muted-foreground">
        {t("errorSubtitle")}
      </p>
      <Button onClick={reset} className="mt-5 rounded-2xl">
        <RefreshCw className="h-4 w-4" />
        {t("retry")}
      </Button>
    </div>
  );
}
