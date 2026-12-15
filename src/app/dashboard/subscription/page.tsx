import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { SubscriptionManager } from "@/components/dashboard/subscription-manager";

export default async function DashboardSubscriptionPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <SubscriptionManager
      store={ctx.store}
      initialRequests={data.upgradeRequests}
    />
  );
}
