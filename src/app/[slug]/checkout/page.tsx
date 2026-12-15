import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicStoreBySlug } from "@/lib/data-service";
import { CheckoutView } from "@/components/storefront/checkout-view";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function StoreCheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await getPublicStoreBySlug(slug);
  if (!data) notFound();

  return (
    <CheckoutView store={data.store} deliveryZones={data.deliveryZones} />
  );
}
