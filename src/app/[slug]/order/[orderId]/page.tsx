import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublicOrderConfirmation } from "@/lib/data-service";
import { OrderConfirmationView } from "@/components/storefront/order-confirmation-view";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ slug: string; orderId: string }>;
}) {
  const { slug, orderId } = await params;
  const data = await getPublicOrderConfirmation(slug, orderId);
  if (!data) notFound();

  return <OrderConfirmationView store={data.store} order={data.order} />;
}
