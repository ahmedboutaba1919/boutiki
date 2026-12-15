import { NextResponse } from "next/server";
import { orderStatusUpdateSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const order = db.orders.find(
          (o) => o.id === id && o.store_id === ctx.store!.id
        );
        if (!order) return null;
        order.status = parsed.data.status;
        order.updated_at = new Date().toISOString();
        return order;
      });
      if (!updated)
        return NextResponse.json(
          { error: "Commande introuvable" },
          { status: 404 }
        );
      return NextResponse.json({ order: updated });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("orders")
      .update({ status: parsed.data.status })
      .eq("id", id)
      .eq("store_id", ctx.store.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ order: data });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
