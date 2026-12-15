import { notFound, redirect } from "next/navigation";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";
import { PrintActions } from "@/components/dashboard/print-actions";
import { formatPrice, formatShortDate, formatTunisianPhone } from "@/lib/utils";

export default async function PrintDeliverySlipPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ctx = await getVendorContext();
  if (!ctx) redirect("/login");
  if (!ctx.store) redirect("/dashboard");

  const data = await getVendorDashboardData(ctx.store.id);
  const order = data.orders.find((o) => o.id === id);
  if (!order) notFound();

  const store = ctx.store;

  return (
    <div className="min-h-screen bg-slate-100 p-4 sm:p-8 print:bg-white print:p-0">
      <div className="mx-auto max-w-2xl">
        <PrintActions orderId={order.id} />

        <article className="rounded-2xl border bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:shadow-none">
          <div className="flex items-start justify-between border-b pb-5">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">
                {store.name}
              </h1>
              <p className="mt-1 text-xs text-slate-600" dir="ltr">
                Tél / WhatsApp : {formatTunisianPhone(store.whatsapp_number)}
              </p>
            </div>
            <div className="text-end">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Bon de livraison
              </p>
              <p className="text-xl font-extrabold text-slate-900">
                #{order.order_number}
              </p>
              <p className="text-xs text-slate-500">
                {formatShortDate(order.created_at)}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 rounded-xl border bg-slate-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Destinataire
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {order.customer_name}
              </p>
              <p className="text-sm text-slate-700" dir="ltr">
                {formatTunisianPhone(order.customer_phone)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">
                Adresse de livraison
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {order.governorate}
              </p>
              <p className="text-sm text-slate-700">{order.address}</p>
            </div>
          </div>

          {order.note && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>Note :</strong> {order.note}
            </div>
          )}

          <table className="mt-6 w-full text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-slate-500">
                <th className="py-2 text-start">Article</th>
                <th className="py-2 text-center">Qté</th>
                <th className="py-2 text-end">Prix unit.</th>
                <th className="py-2 text-end">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {(order.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="py-3">
                    <p className="font-semibold text-slate-900">
                      {item.product_name}
                    </p>
                    {item.variant_label && (
                      <p className="text-xs text-slate-500">
                        {item.variant_label}
                      </p>
                    )}
                  </td>
                  <td className="py-3 text-center font-bold">{item.quantity}</td>
                  <td className="py-3 text-end">
                    {formatPrice(Number(item.unit_price))}
                  </td>
                  <td className="py-3 text-end font-bold">
                    {formatPrice(Number(item.line_total))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 border-t pt-4 text-sm space-y-1.5">
            <div className="flex justify-between text-slate-600">
              <span>Sous-total</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Frais de livraison</span>
              <span>
                {order.delivery_fee === 0
                  ? "Gratuite"
                  : formatPrice(order.delivery_fee)}
              </span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Remise</span>
                <span>-{formatPrice(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex justify-between border-t pt-3 text-lg font-extrabold text-slate-900">
              <span>Montant à encaisser (COD)</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-6 border-t pt-6 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-700">Signature livreur</p>
              <div className="mt-10 border-b border-dashed" />
            </div>
            <div>
              <p className="font-semibold text-slate-700">Signature client</p>
              <div className="mt-10 border-b border-dashed" />
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
