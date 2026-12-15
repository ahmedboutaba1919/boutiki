import { redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { ProductForm } from "@/components/dashboard/product-form";

export default async function NewProductPage() {
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  return (
    <ProductForm
      userId={ctx.user.id}
      storeName={ctx.store.name}
      storeUniverse={ctx.store.theme_universe}
      storePrimaryColor={ctx.store.primary_color}
      categories={data.categories}
    />
  );
}
