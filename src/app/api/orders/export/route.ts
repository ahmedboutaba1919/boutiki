import { NextResponse } from "next/server";
import { getVendorContext, getVendorDashboardData } from "@/lib/data-service";

function escapeCsvCell(value: string | number | null | undefined): string {
  let str = String(value ?? "");
  // Protection contre l'injection de formules CSV/Excel (CSV Injection)
  if (/^[=+\-@\t\r]/.test(str) && !/^\+216\d{8}$/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export async function GET() {
  const ctx = await getVendorContext();
  if (!ctx || !ctx.store) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  if (ctx.store.plan !== "pro") {
    return NextResponse.json(
      { error: "L'export CSV est réservé au plan Pro (25 DT/mois)" },
      { status: 403 }
    );
  }

  const data = await getVendorDashboardData(ctx.store.id);

  const headers = [
    "Numéro",
    "Date",
    "Statut",
    "Client",
    "Téléphone",
    "Gouvernorat",
    "Adresse",
    "Produits",
    "Sous-total (DT)",
    "Livraison (DT)",
    "Remise (DT)",
    "Total (DT)",
    "Code Promo",
    "Note",
  ];

  const rows = data.orders.map((o) => {
    const itemsSummary = (o.items || [])
      .map(
        (i) =>
          `${i.product_name}${i.variant_label ? ` (${i.variant_label})` : ""} x${i.quantity}`
      )
      .join(" | ");

    return [
      `#${o.order_number}`,
      new Date(o.created_at).toLocaleString("fr-TN"),
      o.status,
      o.customer_name,
      o.customer_phone,
      o.governorate,
      o.address,
      itemsSummary,
      o.subtotal.toFixed(2),
      o.delivery_fee.toFixed(2),
      o.discount_amount.toFixed(2),
      o.total.toFixed(2),
      o.promo_code || "",
      o.note || "",
    ]
      .map(escapeCsvCell)
      .join(";");
  });

  // UTF-8 BOM pour ouverture parfaite dans Excel avec accents français & arabe
  const csv = "\uFEFF" + [headers.join(";"), ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="commandes-${ctx.store.slug}-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
