import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicStoreBySlug } from "@/lib/data-service";
import { CartProvider } from "@/components/storefront/cart-context";
import { siteConfig } from "@/config/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublicStoreBySlug(slug);
  if (!data) {
    return { title: "Boutique introuvable" };
  }

  const { store } = data;
  const desc =
    store.description ||
    `Découvrez les produits de ${store.name} et commandez facilement en Tunisie avec paiement à la livraison.`;
  const ogImage = store.banner_url || store.logo_url || "/demo/banner.jpg";

  return {
    title: store.name,
    description: desc,
    openGraph: {
      title: `${store.name} | ${siteConfig.name}`,
      description: desc,
      type: "website",
      images: [{ url: ogImage, alt: store.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: store.name,
      description: desc,
      images: [ogImage],
    },
  };
}

export default async function StoreLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicStoreBySlug(slug);
  if (!data) {
    notFound();
  }

  return (
    <div
      style={
        {
          "--store-primary": data.store.primary_color || "#5B3CF5",
        } as React.CSSProperties
      }
    >
      <CartProvider storeSlug={data.store.slug}>{children}</CartProvider>
    </div>
  );
}
