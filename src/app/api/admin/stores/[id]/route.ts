import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { mutateLocalDb } from "@/lib/local-store";

const adminStoreUpdateSchema = z.object({
  is_active: z.boolean().optional(),
  plan: z.enum(["free", "pro"]).optional(),
  plan_expires_at: z.string().nullable().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const adminCtx = await getAdminContext();
    if (!adminCtx) {
      return NextResponse.json(
        { error: "Accès réservé à l'administrateur" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = adminStoreUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const target = db.stores.find((s) => s.id === id);
        if (!target) return null;

        if (typeof parsed.data.is_active === "boolean") {
          target.is_active = parsed.data.is_active;
        }
        if (parsed.data.plan) {
          target.plan = parsed.data.plan;
        }
        if (parsed.data.plan_expires_at !== undefined) {
          target.plan_expires_at = parsed.data.plan_expires_at;
        }
        target.updated_at = new Date().toISOString();
        return target;
      });

      if (!updated)
        return NextResponse.json(
          { error: "Boutique introuvable" },
          { status: 404 }
        );
      return NextResponse.json({ store: updated });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY manquante" },
        { status: 503 }
      );
    }

    const updatePayload: Record<string, unknown> = {};
    if (typeof parsed.data.is_active === "boolean") {
      updatePayload.is_active = parsed.data.is_active;
    }
    if (parsed.data.plan) {
      updatePayload.plan = parsed.data.plan;
    }
    if (parsed.data.plan_expires_at !== undefined) {
      updatePayload.plan_expires_at = parsed.data.plan_expires_at;
    }

    const { data, error } = await admin
      .from("stores")
      .update(updatePayload)
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ store: data });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
