import { NextResponse } from "next/server";
import { validatePromoSchema } from "@/lib/validations";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { readLocalDb } from "@/lib/local-store";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  try {
    const ipHeader =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "127.0.0.1";
    const ipLimit = checkRateLimit(
      `promo:${ipHeader}`,
      20,
      10 * 60 * 1000
    );
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          valid: false,
          error: "Trop de tentatives. Veuillez réessayer dans quelques minutes.",
        },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = validatePromoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { valid: false, error: "Code promo invalide" },
        { status: 400 }
      );
    }

    const { storeSlug, subtotal } = parsed.data;
    const code = parsed.data.code.toUpperCase();

    let promo: {
      code: string;
      discount_type: "percentage" | "fixed";
      discount_value: number;
      expires_at?: string | null;
      max_uses?: number | null;
      uses_count: number;
      is_active: boolean;
    } | null = null;

    if (!isSupabaseConfigured()) {
      const db = readLocalDb();
      const targetSlug = storeSlug === "demo" ? "artisanat-aschi" : storeSlug;
      const store = db.stores.find(
        (s) => s.slug === targetSlug && s.is_active
      );
      if (store && store.plan === "pro") {
        promo =
          db.promoCodes.find(
            (p) => p.store_id === store.id && p.code.toUpperCase() === code
          ) || null;
      }
    } else {
      const admin = createAdminSupabaseClient();
      if (!admin) {
        return NextResponse.json(
          { valid: false, error: "Service indisponible" },
          { status: 503 }
        );
      }

      const { data: store } = await admin
        .from("stores")
        .select("id, plan")
        .eq("slug", storeSlug)
        .eq("is_active", true)
        .single();

      if (!store || store.plan !== "pro") {
        return NextResponse.json({
          valid: false,
          error: "Code promo introuvable",
        });
      }

      const { data } = await admin
        .from("promo_codes")
        .select("*")
        .eq("store_id", store.id)
        .eq("code", code)
        .maybeSingle();

      if (data) {
        promo = {
          code: data.code,
          discount_type: data.discount_type,
          discount_value: Number(data.discount_value),
          expires_at: data.expires_at,
          max_uses: data.max_uses,
          uses_count: data.uses_count,
          is_active: data.is_active,
        };
      }
    }

    if (!promo || !promo.is_active) {
      return NextResponse.json({
        valid: false,
        error: "Code promo invalide ou inactif",
      });
    }

    if (promo.expires_at && new Date(promo.expires_at) < new Date()) {
      return NextResponse.json({
        valid: false,
        error: "Ce code promo a expiré",
      });
    }

    if (promo.max_uses != null && promo.uses_count >= promo.max_uses) {
      return NextResponse.json({
        valid: false,
        error: "Ce code promo a atteint sa limite d'utilisation",
      });
    }

    const discountAmount =
      promo.discount_type === "percentage"
        ? Math.min(
            subtotal,
            Number(((subtotal * promo.discount_value) / 100).toFixed(2))
          )
        : Math.min(subtotal, Number(promo.discount_value.toFixed(2)));

    return NextResponse.json({
      valid: true,
      code: promo.code,
      discountType: promo.discount_type,
      discountValue: promo.discount_value,
      discountAmount,
    });
  } catch {
    return NextResponse.json(
      { valid: false, error: "Erreur lors de la vérification du code" },
      { status: 500 }
    );
  }
}
