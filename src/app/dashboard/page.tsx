import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { OverviewClient } from "@/components/dashboard/overview-client";
import { CreateStoreStudio } from "@/components/dashboard/create-store-studio";

export const dynamic = "force-dynamic";

export default async function DashboardHomePage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (ctx.isAdmin) redirect("/admin");

  // Si le vendeur n'a pas encore créé sa boutique, il la crée lui-même directement ici !
  if (!ctx.store || !ctx.store.onboarding_completed) {
    return <CreateStoreStudio user={ctx.user} />;
  }

  const data = await getVendorDashboardData(ctx.store.id);

  return (
    <OverviewClient
      user={ctx.user}
      store={ctx.store}
      products={data.products}
      orders={data.orders}
    />
  );
}
