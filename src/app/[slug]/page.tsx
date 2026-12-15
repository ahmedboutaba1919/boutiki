import { notFound } from "next/navigation";
import { getPublicStoreBySlug } from "@/lib/data-service";
import { StorefrontView } from "@/components/storefront/storefront-view";

export default async function StorefrontPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicStoreBySlug(slug);
  if (!data) notFound();

  return (
    <StorefrontView
      store={data.store}
      categories={data.categories}
      products={data.products}
    />
  );
}
