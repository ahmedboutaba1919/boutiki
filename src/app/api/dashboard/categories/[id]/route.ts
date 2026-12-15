import { NextResponse } from "next/server";
import { z } from "zod";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";
import { slugify } from "@/lib/utils";

const updateCategorySchema = z.object({
  name: z.string().trim().min(1).max(60).optional(),
  name_ar: z.string().trim().max(60).optional().nullable(),
  icon: z.string().trim().max(40).optional().nullable(),
  description: z.string().trim().max(200).optional().nullable(),
  sort_order: z.number().int().min(0).optional(),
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
    const parsed = updateCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }

    const input = parsed.data;

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const cat = db.categories.find(
          (c) => c.id === id && c.store_id === ctx.store!.id
        );
        if (!cat) return null;

        if (input.name !== undefined) {
          cat.name = input.name;
          cat.slug = slugify(input.name) || cat.slug;
        }
        if (input.name_ar !== undefined) cat.name_ar = input.name_ar || null;
        if (input.icon !== undefined) cat.icon = input.icon || "sparkles";
        if (input.description !== undefined)
          cat.description = input.description || null;
        if (input.sort_order !== undefined) cat.sort_order = input.sort_order;

        // Update embedded category on products in local DB
        for (const p of db.products) {
          if (p.store_id === ctx.store!.id && p.category_id === cat.id) {
            p.category = { ...cat };
          }
        }

        return cat;
      });

      if (!updated) {
        return NextResponse.json(
          { error: "Catégorie introuvable" },
          { status: 404 }
        );
      }
      return NextResponse.json({ category: updated });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const patchData: Record<string, unknown> = {};
    if (input.name !== undefined) {
      patchData.name = input.name;
      patchData.slug = slugify(input.name) || `cat-${Date.now()}`;
    }
    if (input.name_ar !== undefined) patchData.name_ar = input.name_ar || null;
    if (input.sort_order !== undefined) patchData.sort_order = input.sort_order;

    const { data, error } = await supabase
      .from("categories")
      .update(patchData)
      .eq("id", id)
      .eq("store_id", ctx.store.id)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({
      category: {
        ...data,
        icon: input.icon ?? data.icon ?? "sparkles",
        description: input.description ?? data.description ?? null,
      },
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    if (!isSupabaseConfigured()) {
      mutateLocalDb((db) => {
        db.categories = db.categories.filter(
          (c) => !(c.id === id && c.store_id === ctx.store!.id)
        );
        for (const p of db.products) {
          if (p.store_id === ctx.store!.id && p.category_id === id) {
            p.category_id = null;
            p.category = null;
          }
        }
      });
      return NextResponse.json({ ok: true });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    await supabase
      .from("products")
      .update({ category_id: null })
      .eq("category_id", id)
      .eq("store_id", ctx.store.id);

    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", id)
      .eq("store_id", ctx.store.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
