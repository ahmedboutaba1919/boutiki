import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { BoutikiLogo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

export default async function NotFound() {
  const t = await getTranslations("common");

  return (
    <div className="boutiki-hero-bg flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <BoutikiLogo size="lg" />
      <h1 className="mt-6 text-4xl font-extrabold text-[#16192C]">404</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        {t("notFoundSubtitle")}
      </p>
      <div className="mt-6 flex gap-3">
        <Button asChild className="rounded-2xl">
          <Link href="/">{t("backHome")}</Link>
        </Button>
        <Button variant="outline" asChild className="rounded-2xl">
          <Link href="/register">{t("register")}</Link>
        </Button>
      </div>
    </div>
  );
}
