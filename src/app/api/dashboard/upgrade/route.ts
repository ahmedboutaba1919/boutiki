import { NextResponse } from "next/server";
import { upgradeRequestSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";
import { normalizeTunisianPhone } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = upgradeRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Formulaire invalide" },
        { status: 400 }
      );
    }

    const normalizedPhone = `+${normalizeTunisianPhone(parsed.data.phone)}`;

    if (!isSupabaseConfigured()) {
      const created = mutateLocalDb((db) => {
        const req = {
          id: `upg-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          store_id: ctx.store!.id,
          user_id: ctx.user.id,
          payment_method: parsed.data.payment_method,
          reference_note: parsed.data.reference_note,
          phone: normalizedPhone,
          status: "pending" as const,
          created_at: new Date().toISOString(),
          store_name: ctx.store!.name,
          store_slug: ctx.store!.slug,
          user_email: ctx.user.email,
        };
        db.upgradeRequests.unshift(req);
        return req;
      });
      return NextResponse.json({ request: created }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("upgrade_requests")
      .insert({
        store_id: ctx.store.id,
        user_id: ctx.user.id,
        payment_method: parsed.data.payment_method,
        reference_note: parsed.data.reference_note,
        phone: normalizedPhone,
        status: "pending",
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ request: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
