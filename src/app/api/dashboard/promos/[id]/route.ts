import { NextResponse } from "next/server";
import { z } from "zod";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";

const togglePromoSchema = z.object({
  is_active: z.boolean(),
});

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
    const parsed = togglePromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const promo = db.promoCodes.find(
          (p) => p.id === id && p.store_id === ctx.store!.id
        );
        if (!promo) return null;
        promo.is_active = parsed.data.is_active;
        return promo;
      });
      if (!updated)
        return NextResponse.json({ error: "Introuvable" }, { status: 404 });
      return NextResponse.json({ promo: updated });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase)
      return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("promo_codes")
      .update({ is_active: parsed.data.is_active })
      .eq("id", id)
      .eq("store_id", ctx.store.id)
      .select()
      .single();

    if (error)
      return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ promo: data });
  } catch {
    return NextResponse.json(
      { error: "Erreur lors de la mise à jour du code promo" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const ctx = await getVendorContext();
  if (!ctx || !ctx.store) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    mutateLocalDb((db) => {
      db.promoCodes = db.promoCodes.filter(
        (p) => !(p.id === id && p.store_id === ctx.store!.id)
      );
    });
    return NextResponse.json({ ok: true });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

  const { error } = await supabase
    .from("promo_codes")
    .delete()
    .eq("id", id)
    .eq("store_id", ctx.store.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
