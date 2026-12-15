import { NextResponse } from "next/server";
import { z } from "zod";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb, readLocalDb } from "@/lib/local-store";
import { slugify } from "@/lib/utils";
import type { Category } from "@/types/database";

const singleCategorySchema = z.object({
  name: z.string().trim().min(1, "Nom de catégorie requis").max(60),
  name_ar: z.string().trim().max(60).optional().nullable(),
  icon: z.string().trim().max(40).optional().nullable(),
  description: z.string().trim().max(200).optional().nullable(),
});

const bulkCategoriesSchema = z.object({
  categories: z
    .array(singleCategorySchema)
    .min(1, "Sélectionnez au moins une catégorie")
    .max(30),
  replaceExisting: z.boolean().optional().default(false),
});

const reorderSchema = z.object({
  orderedIds: z.array(z.string().min(1)).min(1),
});

export async function GET() {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    if (!isSupabaseConfigured()) {
      const db = readLocalDb();
      const categories = db.categories
        .filter((c) => c.store_id === ctx.store!.id)
        .sort((a, b) => a.sort_order - b.sort_order);
      return NextResponse.json({ categories });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .eq("store_id", ctx.store.id)
      .order("sort_order", { ascending: true });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ categories: data || [] });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();

    // Support bulk category creation / preset selection
    if (body && Array.isArray(body.categories)) {
      const parsedBulk = bulkCategoriesSchema.safeParse(body);
      if (!parsedBulk.success) {
        return NextResponse.json(
          { error: parsedBulk.error.issues[0]?.message || "Catégories invalides" },
          { status: 400 }
        );
      }

      if (!isSupabaseConfigured()) {
        const categories = mutateLocalDb((db) => {
          const storeId = ctx.store!.id;
          if (parsedBulk.data.replaceExisting) {
            db.categories = db.categories.filter((c) => c.store_id !== storeId);
          }

          const existing = db.categories.filter((c) => c.store_id === storeId);
          const existingNames = new Set(
            existing.map((c) => c.name.trim().toLowerCase())
          );

          let nextOrder = existing.length + 1;
          for (const item of parsedBulk.data.categories) {
            if (existingNames.has(item.name.trim().toLowerCase())) continue;
            const slug = slugify(item.name) || `cat-${Date.now()}-${nextOrder}`;
            const cat: Category = {
              id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${nextOrder}`,
              store_id: storeId,
              name: item.name.trim(),
              name_ar: item.name_ar?.trim() || null,
              slug,
              icon: item.icon || "sparkles",
              description: item.description?.trim() || null,
              sort_order: nextOrder,
              created_at: new Date().toISOString(),
            };
            db.categories.push(cat);
            existingNames.add(item.name.trim().toLowerCase());
            nextOrder += 1;
          }

          return db.categories
            .filter((c) => c.store_id === storeId)
            .sort((a, b) => a.sort_order - b.sort_order);
        });

        return NextResponse.json({ categories }, { status: 201 });
      }

      const supabase = await createServerSupabaseClient();
      if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

      if (parsedBulk.data.replaceExisting) {
        await supabase.from("categories").delete().eq("store_id", ctx.store.id);
      }

      const rows = parsedBulk.data.categories.map((item, idx) => ({
        store_id: ctx.store!.id,
        name: item.name.trim(),
        name_ar: item.name_ar?.trim() || null,
        slug: slugify(item.name) || `cat-${Date.now()}-${idx}`,
        sort_order: idx + 1,
      }));

      const { data, error } = await supabase
        .from("categories")
        .insert(rows)
        .select();

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ categories: data || [] }, { status: 201 });
    }

    // Single category creation
    const parsed = singleCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Nom de catégorie requis" },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name) || `cat-${Date.now()}`;

    if (!isSupabaseConfigured()) {
      const created = mutateLocalDb((db) => {
        const ownCats = db.categories.filter(
          (c) => c.store_id === ctx.store!.id
        );
        const cat: Category = {
          id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          store_id: ctx.store!.id,
          name: parsed.data.name,
          name_ar: parsed.data.name_ar || null,
          slug,
          icon: parsed.data.icon || "sparkles",
          description: parsed.data.description || null,
          sort_order: ownCats.length + 1,
          created_at: new Date().toISOString(),
        };
        db.categories.push(cat);
        return cat;
      });
      return NextResponse.json({ category: created }, { status: 201 });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data, error } = await supabase
      .from("categories")
      .insert({
        store_id: ctx.store.id,
        name: parsed.data.name,
        name_ar: parsed.data.name_ar || null,
        slug,
      })
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json(
      {
        category: {
          ...data,
          icon: parsed.data.icon || "sparkles",
          description: parsed.data.description || null,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = reorderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Ordre invalide" }, { status: 400 });
    }

    const { orderedIds } = parsed.data;

    if (!isSupabaseConfigured()) {
      const categories = mutateLocalDb((db) => {
        const storeId = ctx.store!.id;
        orderedIds.forEach((id, index) => {
          const cat = db.categories.find(
            (c) => c.id === id && c.store_id === storeId
          );
          if (cat) {
            cat.sort_order = index + 1;
          }
        });
        return db.categories
          .filter((c) => c.store_id === storeId)
          .sort((a, b) => a.sort_order - b.sort_order);
      });
      return NextResponse.json({ categories });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    await Promise.all(
      orderedIds.map((id, idx) =>
        supabase
          .from("categories")
          .update({ sort_order: idx + 1 })
          .eq("id", id)
          .eq("store_id", ctx.store!.id)
      )
    );

    const { data } = await supabase
      .from("categories")
      .select("*")
      .eq("store_id", ctx.store.id)
      .order("sort_order", { ascending: true });

    return NextResponse.json({ categories: data || [] });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
