import { NextResponse } from "next/server";
import { productSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";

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
    const store = ctx.store;

    if (
      Object.keys(body).length === 1 &&
      typeof body.is_active === "boolean"
    ) {
      if (!isSupabaseConfigured()) {
        const result = mutateLocalDb((db) => {
          const prod = db.products.find(
            (p) => p.id === id && p.store_id === store.id
          );
          if (!prod) return null;
          prod.is_active = body.is_active;
          return prod;
        });
        if (!result)
          return NextResponse.json({ error: "Introuvable" }, { status: 404 });
        return NextResponse.json({ product: result });
      }

      const supabase = await createServerSupabaseClient();
      if (!supabase)
        return NextResponse.json({ error: "Erreur" }, { status: 500 });

      const { data, error } = await supabase
        .from("products")
        .update({ is_active: body.is_active })
        .eq("id", id)
        .eq("store_id", store.id)
        .select()
        .single();

      if (error)
        return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ product: data });
    }

    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const input = parsed.data;

    if (!isSupabaseConfigured()) {
      const updated = mutateLocalDb((db) => {
        const idx = db.products.findIndex(
          (p) => p.id === id && p.store_id === store.id
        );
        if (idx === -1) return null;
        const category =
          db.categories.find(
            (c) => c.id === input.category_id && c.store_id === store.id
          ) || null;

        db.products[idx] = {
          ...db.products[idx],
          category_id: category ? category.id : null,
          category,
          name: input.name,
          name_ar: input.name_ar || null,
          description: input.description || "",
          description_ar: input.description_ar || null,
          price: input.price,
          compare_at_price: input.compare_at_price ?? null,
          stock: input.track_stock ? (input.stock ?? 0) : null,
          track_stock: input.track_stock,
          is_active: input.is_active,
          is_featured: input.is_featured ?? db.products[idx].is_featured ?? false,
          badge_text:
            input.badge_text !== undefined
              ? input.badge_text || null
              : db.products[idx].badge_text || null,
          images: input.images.map((url, i) => ({
            id: `img-${id}-${i}`,
            store_id: store.id,
            product_id: id,
            url,
            sort_order: i,
          })),
          variants: input.variants.map((v, i) => ({
            id: `var-${id}-${i}`,
            store_id: store.id,
            product_id: id,
            name: v.name,
            value: v.value,
            price_adjustment: v.price_adjustment,
            stock: v.stock ?? null,
          })),
        };
        return db.products[idx];
      });

      if (!updated)
        return NextResponse.json({ error: "Introuvable" }, { status: 404 });
      return NextResponse.json({ product: updated });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { data: updated, error } = await supabase
      .from("products")
      .update({
        category_id: input.category_id || null,
        name: input.name,
        name_ar: input.name_ar || null,
        description: input.description || "",
        description_ar: input.description_ar || null,
        price: input.price,
        compare_at_price: input.compare_at_price ?? null,
        stock: input.track_stock ? (input.stock ?? 0) : null,
        track_stock: input.track_stock,
        is_active: input.is_active,
      })
      .eq("id", id)
      .eq("store_id", store.id)
      .select()
      .single();

    if (error || !updated) {
      return NextResponse.json(
        { error: error?.message || "Erreur mise à jour" },
        { status: 400 }
      );
    }

    await supabase
      .from("product_images")
      .delete()
      .eq("product_id", id)
      .eq("store_id", store.id);
    if (input.images.length > 0) {
      await supabase.from("product_images").insert(
        input.images.map((url, i) => ({
          store_id: store.id,
          product_id: id,
          url,
          sort_order: i,
        }))
      );
    }

    await supabase
      .from("product_variants")
      .delete()
      .eq("product_id", id)
      .eq("store_id", store.id);
    if (input.variants.length > 0) {
      await supabase.from("product_variants").insert(
        input.variants.map((v) => ({
          store_id: store.id,
          product_id: id,
          name: v.name,
          value: v.value,
          price_adjustment: v.price_adjustment,
          stock: v.stock ?? null,
        }))
      );
    }

    return NextResponse.json({ product: updated });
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
        db.products = db.products.filter(
          (p) => !(p.id === id && p.store_id === ctx.store!.id)
        );
      });
      return NextResponse.json({ ok: true });
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const { error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .eq("store_id", ctx.store.id);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
