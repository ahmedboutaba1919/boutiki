import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { CategoriesManager } from "@/components/dashboard/categories-manager";

export default async function DashboardCategoriesPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <CategoriesManager
      store={ctx.store}
      initialCategories={data.categories}
      products={data.products}
    />
  );
}
