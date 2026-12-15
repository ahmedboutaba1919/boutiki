import { notFound, redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { OrderDetailClient } from "@/components/dashboard/order-detail-client";

export default async function DashboardOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  const order = data.orders.find((o) => o.id === id);
  if (!order) notFound();

  return <OrderDetailClient store={ctx.store} initialOrder={order} />;
}
