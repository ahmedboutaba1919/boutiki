import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { DeliveryManager } from "@/components/dashboard/delivery-manager";

export default async function DashboardDeliveryPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <DeliveryManager store={ctx.store} initialZones={data.deliveryZones} />
  );
}
