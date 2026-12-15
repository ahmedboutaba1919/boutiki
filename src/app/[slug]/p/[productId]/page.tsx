import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicProductDetail } from "@/lib/data-service";
import { ProductDetailView } from "@/components/storefront/product-detail-view";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; productId: string }>;
}): Promise<Metadata> {
  const { slug, productId } = await params;
  const data = await getPublicProductDetail(slug, productId);
  if (!data) return { title: "Produit introuvable" };

  const { store, product } = data;
  const img = product.images?.[0]?.url || store.banner_url || "/demo/banner.jpg";

  return {
    title: `${product.name} — ${store.name}`,
    description:
      product.description ||
      `${product.name} à ${formatPrice(product.price)} chez ${store.name}. Paiement à la livraison en Tunisie.`,
    openGraph: {
      title: `${product.name} (${formatPrice(product.price)}) — ${store.name}`,
      description: product.description || store.description,
      images: [{ url: img, alt: product.name }],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { slug, productId } = await params;
  const data = await getPublicProductDetail(slug, productId);
  if (!data) notFound();

  return (
    <ProductDetailView
      store={data.store}
      product={data.product}
      related={data.related}
    />
  );
}
