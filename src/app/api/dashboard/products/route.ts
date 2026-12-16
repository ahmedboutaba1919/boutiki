import { NextResponse } from "next/server";
import { productSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";
import { siteConfig } from "@/config/site";
import { getSubscriptionStatus } from "@/lib/utils";
import type { Product } from "@/types/database";

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const sub = getSubscriptionStatus(ctx.store);
    if (sub.isExpired) {
      return NextResponse.json(
        {
          error:
            "Votre essai gratuit de 15 jours (ou abonnement Pro) a expiré. Passez à l'abonnement Pro dans l'onglet Abonnement pour continuer.",
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données produit invalides" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const store = ctx.store;

    if (!isSupabaseConfigured()) {
      const result = mutateLocalDb((db) => {
        const ownProducts = db.products.filter((p) => p.store_id === store.id);
        if (
          store.plan === "free" &&
          ownProducts.length >= siteConfig.plans.free.maxProducts
        ) {
          return {
            error:
              "Limite de 10 produits atteinte sur le plan Gratuit. Passez au plan Pro pour ajouter des produits illimités.",
            status: 403 as const,
          };
        }

        const id = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        const category =
          db.categories.find(
            (c) => c.id === input.category_id && c.store_id === store.id
          ) || null;

        const newProduct: Product = {
          id,
          store_id: store.id,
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
          is_featured: input.is_featured ?? false,
          badge_text: input.badge_text || null,
          sort_order: ownProducts.length + 1,
          created_at: new Date().toISOString(),
          images: input.images.map((url, idx) => ({
            id: `img-${id}-${idx}`,
            store_id: store.id,
            product_id: id,
            url,
            sort_order: idx,
          })),
          variants: input.variants.map((v, idx) => ({
            id: `var-${id}-${idx}`,
            store_id: store.id,
            product_id: id,
            name: v.name,
            value: v.value,
            price_adjustment: v.price_adjustment,
            stock: v.stock ?? null,
          })),
        };

        db.products.unshift(newProduct);
        return { product: newProduct };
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
    if (!supabase) {
      return NextResponse.json({ error: "Erreur Supabase" }, { status: 500 });
    }

    if (store.plan === "free") {
      const { count } = await supabase
        .from("products")
        .select("id", { count: "exact", head: true })
        .eq("store_id", store.id);

      if ((count || 0) >= siteConfig.plans.free.maxProducts) {
        return NextResponse.json(
          {
            error:
              "Limite de 10 produits atteinte sur le plan Gratuit. Passez au plan Pro pour ajouter des produits illimités.",
          },
          { status: 403 }
        );
      }
    }

    const baseProductRow = {
      store_id: store.id,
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
    };

    let { data: created, error } = await supabase
      .from("products")
      .insert({
        ...baseProductRow,
        is_featured: input.is_featured ?? false,
        badge_text: input.badge_text || null,
      })
      .select()
      .single();

    if (error && /(is_featured|badge_text)/i.test(error.message)) {
      const retry = await supabase
        .from("products")
        .insert(baseProductRow)
        .select()
        .single();
      created = retry.data;
      error = retry.error;
    }

    if (error || !created) {
      return NextResponse.json(
        { error: error?.message || "Erreur création produit" },
        { status: 400 }
      );
    }

    if (input.images.length > 0) {
      await supabase.from("product_images").insert(
        input.images.map((url, idx) => ({
          store_id: store.id,
          product_id: created.id,
          url,
          sort_order: idx,
        }))
      );
    }

    if (input.variants.length > 0) {
      await supabase.from("product_variants").insert(
        input.variants.map((v) => ({
          store_id: store.id,
          product_id: created.id,
          name: v.name,
          value: v.value,
          price_adjustment: v.price_adjustment,
          stock: v.stock ?? null,
        }))
      );
    }

    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
