import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { OrdersManager } from "@/components/dashboard/orders-manager";

export default async function DashboardOrdersPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return <OrdersManager store={ctx.store} orders={data.orders} />;
}
