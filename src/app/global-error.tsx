"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function RootGlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="fr">
      <body className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FC] p-6 text-center text-[#121526] antialiased">
        <div className="mx-auto max-w-md rounded-3xl border border-[#E6E4F4] bg-white p-8 shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-extrabold text-[#16192C]">
            Une erreur inattendue est survenue
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            حدث خطأ غير متوقع — Vous pouvez recharger la page en toute sécurité.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-2xl bg-[#5B3CF5] px-6 text-sm font-extrabold text-white shadow-md transition-transform active:scale-95 cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Réessayer / إعادة المحاولة</span>
          </button>
        </div>
      </body>
    </html>
  );
}
