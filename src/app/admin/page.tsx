import { redirect } from "next/navigation";
import { getAdminContext, getAdminOverviewData } from "@/lib/data-service";
import { AdminDashboardClient } from "@/components/admin/admin-dashboard-client";

export default async function AdminPage() {
  const adminCtx = await getAdminContext();
  if (!adminCtx) {
    redirect("/admin/login?expired=1");
  }

  const data = await getAdminOverviewData();

  return (
    <AdminDashboardClient
      adminProfile={adminCtx.admin}
      initialAccounts={data.accounts}
      initialStores={data.stores}
      initialRequests={data.upgradeRequests}
      totalOrders={data.totalOrders}
    />
  );
}
