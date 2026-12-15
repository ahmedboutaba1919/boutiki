import { NextResponse } from "next/server";
import { deliverySettingsSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";

export async function PATCH(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = deliverySettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Paramètres de livraison invalides",
        },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (!isSupabaseConfigured()) {
      mutateLocalDb((db) => {
        const st = db.stores.find((s) => s.id === ctx.store!.id);
        if (!st) return;
        st.delivery_mode = input.delivery_mode;
        st.default_delivery_fee = input.default_delivery_fee;
        st.free_delivery_threshold = input.free_delivery_threshold ?? null;
        if (input.zones) {
          db.deliveryZones = db.deliveryZones.filter(
            (z) => z.store_id !== st.id
          );
          db.deliveryZones.push(
            ...input.zones.map((z, idx) => ({
              id: `zone-${st.id}-${idx + 1}`,
              store_id: st.id,
              governorate: z.governorate,
              fee: z.fee,
              is_active: z.is_active,
            }))
          );
        }
      });
      return NextResponse.json({ ok: true });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { error } = await supabase
      .from("stores")
      .update({
        delivery_mode: input.delivery_mode,
        default_delivery_fee: input.default_delivery_fee,
        free_delivery_threshold: input.free_delivery_threshold ?? null,
      })
      .eq("id", ctx.store.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (input.zones && input.zones.length > 0) {
      await supabase.from("delivery_zones").upsert(
        input.zones.map((z) => ({
          store_id: ctx.store!.id,
          governorate: z.governorate,
          fee: z.fee,
          is_active: z.is_active,
        })),
        { onConflict: "store_id,governorate" }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
