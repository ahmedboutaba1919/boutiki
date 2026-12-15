import { NextResponse } from "next/server";
import { slugSchema } from "@/lib/validations";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { readLocalDb } from "@/lib/local-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawSlug = searchParams.get("slug") || "";
  const excludeStoreId = searchParams.get("excludeStoreId") || "";

  const parsed = slugSchema.safeParse(rawSlug);
  if (!parsed.success) {
    return NextResponse.json({
      available: false,
      reason: parsed.error.issues[0]?.message || "Slug invalide",
    });
  }

  const slug = parsed.data;

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const conflict = db.stores.some(
      (s) => s.slug.toLowerCase() === slug && s.id !== excludeStoreId
    );
    return NextResponse.json({
      available: !conflict,
      reason: conflict ? "Ce lien est déjà utilisé par une autre boutique" : null,
    });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ available: true, reason: null });
  }

  let query = supabase.from("stores").select("id").eq("slug", slug);
  if (excludeStoreId) {
    query = query.neq("id", excludeStoreId);
  }
  const { data } = await query.maybeSingle();

  return NextResponse.json({
    available: !data,
    reason: data ? "Ce lien est déjà utilisé par une autre boutique" : null,
  });
}
