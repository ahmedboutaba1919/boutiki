import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { SettingsManager } from "@/components/dashboard/settings-manager";

export default async function DashboardSettingsPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <SettingsManager
      store={ctx.store}
      userId={ctx.user.id}
      categories={data.categories}
      products={data.products.slice(0, 6)}
    />
  );
}
