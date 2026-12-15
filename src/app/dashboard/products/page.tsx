import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { ProductsManager } from "@/components/dashboard/products-manager";

export default async function DashboardProductsPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <ProductsManager
      store={ctx.store}
      initialProducts={data.products}
      initialCategories={data.categories}
    />
  );
}
