import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getVendorContext();
  if (!ctx) {
    redirect("/login?expired=1");
  }

  // L'administrateur est 100 % séparé de l'espace vendeur : il ne crée jamais de boutique
  if (ctx.isAdmin) {
    redirect("/admin");
  }

  let pendingOrdersCount = 0;
  if (ctx.store) {
    const data = await getVendorDashboardData(ctx.store.id);
    pendingOrdersCount = data.orders.filter((o) => o.status === "new").length;
  }

  return (
    <DashboardShell
      user={ctx.user}
      store={ctx.store}
      pendingOrdersCount={pendingOrdersCount}
    >
      {children}
    </DashboardShell>
  );
}
