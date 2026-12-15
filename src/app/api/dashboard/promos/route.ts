import { NextResponse } from "next/server";
import { promoCodeSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }
    if (ctx.store.plan !== "pro") {
      return NextResponse.json(
        { error: "Les codes promo sont réservés au plan Pro" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = promoCodeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Code promo invalide" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (!isSupabaseConfigured()) {
      const result = mutateLocalDb((db) => {
        if (
          db.promoCodes.some(
            (p) => p.store_id === ctx.store!.id && p.code === input.code
          )
        ) {
          return { error: "Ce code existe déjà", status: 400 as const };
        }
        const created = {
          id: `promo-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          store_id: ctx.store!.id,
          code: input.code,
          discount_type: input.discount_type,
          discount_value: input.discount_value,
          expires_at: input.expires_at || null,
          max_uses: input.max_uses ?? null,
          uses_count: 0,
          is_active: input.is_active,
          created_at: new Date().toISOString(),
        };
        db.promoCodes.unshift(created);
        return { promo: created };
      });

      if ("error" in result) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status }
        );
      }
      return NextResponse.json(result, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("promo_codes")
      .insert({
        store_id: ctx.store.id,
        code: input.code,
        discount_type: input.discount_type,
        discount_value: input.discount_value,
        expires_at: input.expires_at || null,
        max_uses: input.max_uses ?? null,
        is_active: input.is_active,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json(
        { error: error.code === "23505" ? "Ce code existe déjà" : error.message },
        { status: 400 }
      );
    }
    return NextResponse.json({ promo: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
