import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { PromosManager } from "@/components/dashboard/promos-manager";

export default async function DashboardPromosPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return <PromosManager store={ctx.store} initialPromos={data.promoCodes} />;
}
