import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { mutateLocalDb } from "@/lib/local-store";

const reviewSchema = z.object({
  action: z.enum(["approve", "reject"]),
  months: z.number().int().min(1).max(24).default(1),
  admin_note: z.string().max(300).optional().default(""),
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
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Action invalide" }, { status: 400 });
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30 * parsed.data.months);

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const req = db.upgradeRequests.find((r) => r.id === id);
        if (!req) return null;

        req.status = parsed.data.action === "approve" ? "approved" : "rejected";
        req.admin_note = parsed.data.admin_note;
        req.reviewed_at = new Date().toISOString();

        if (parsed.data.action === "approve") {
          const target = db.stores.find((s) => s.id === req.store_id);
          if (target) {
            target.plan = "pro";
            target.plan_expires_at = expiresAt.toISOString();
          }
        }
        return req;
      });

      if (!updated)
        return NextResponse.json(
          { error: "Demande introuvable" },
          { status: 404 }
        );
      return NextResponse.json({ request: updated });
    }

    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Service admin indisponible" },
        { status: 503 }
      );
    }

    const { data: reqRow } = await admin
      .from("upgrade_requests")
      .select("*")
      .eq("id", id)
      .single();

    if (!reqRow) {
      return NextResponse.json({ error: "Demande introuvable" }, { status: 404 });
    }

    const nextStatus = parsed.data.action === "approve" ? "approved" : "rejected";

    const { data: updatedReq, error } = await admin
      .from("upgrade_requests")
      .update({
        status: nextStatus,
        admin_note: parsed.data.admin_note,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (parsed.data.action === "approve") {
      await admin
        .from("stores")
        .update({
          plan: "pro",
          plan_expires_at: expiresAt.toISOString(),
        })
        .eq("id", reqRow.store_id);
    }

    return NextResponse.json({ request: updatedReq });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
