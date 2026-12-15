import { getTranslations } from "next-intl/server";

export default async function GlobalLoading() {
  const t = await getTranslations("common");

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#5B3CF5]/20 border-t-[#5B3CF5]" />
        <p className="text-xs font-semibold text-muted-foreground">
          {t("loading")}
        </p>
      </div>
    </div>
  );
}
