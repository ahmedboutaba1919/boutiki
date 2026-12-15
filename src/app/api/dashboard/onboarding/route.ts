import { NextResponse } from "next/server";
import { onboardingSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";
import { normalizeTunisianPhone, slugify } from "@/lib/utils";
import { DEFAULT_WHATSAPP_TEMPLATE, getStoreUniverse } from "@/lib/constants";
import type { Category, Store } from "@/types/database";

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = onboardingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Données invalides" },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const normalizedWa = normalizeTunisianPhone(input.whatsapp_number);

    if (!isSupabaseConfigured()) {
      const result = mutateLocalDb((db) => {
        const existingOwn = db.stores.find((s) => s.owner_id === ctx.user.id);
        let finalSlug = input.slug.toLowerCase();
        let suffix = 2;
        while (
          db.stores.some(
            (s) =>
              s.slug.toLowerCase() === finalSlug && s.owner_id !== ctx.user.id
          )
        ) {
          finalSlug = `${input.slug.toLowerCase()}-${suffix}`;
          suffix += 1;
        }

        const storeId = existingOwn
          ? existingOwn.id
          : `store-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

        // Save vendor's chosen custom categories for this store
        const chosenCategories =
          input.categories && input.categories.length > 0
            ? input.categories
            : getStoreUniverse(
                input.theme_universe,
                input.name,
                input.primary_color
              ).defaultCategories.map((c) => ({
                name: c.fr,
                name_ar: c.ar,
                icon: c.icon,
              }));

        const existingStoreCats = db.categories.filter(
          (c) => c.store_id === storeId
        );
        if (existingStoreCats.length === 0 || (input.categories && input.categories.length > 0)) {
          db.categories = db.categories.filter((c) => c.store_id !== storeId);
          chosenCategories.forEach((catItem, idx) => {
            const cat: Category = {
              id: `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}-${idx}`,
              store_id: storeId,
              name: catItem.name.trim(),
              name_ar: catItem.name_ar?.trim() || null,
              slug: slugify(catItem.name) || `cat-${idx + 1}`,
              icon: catItem.icon || "sparkles",
              sort_order: idx + 1,
              created_at: new Date().toISOString(),
            };
            db.categories.push(cat);
          });
        }

        if (existingOwn) {
          existingOwn.name = input.name;
          existingOwn.slug = finalSlug;
          existingOwn.description = input.description;
          existingOwn.primary_color = input.primary_color;
          existingOwn.theme_universe = input.theme_universe || "parfum_oud_luxe";
          existingOwn.logo_url = input.logo_url ?? existingOwn.logo_url;
          existingOwn.banner_url = input.banner_url ?? existingOwn.banner_url;
          existingOwn.whatsapp_number = normalizedWa;
          existingOwn.instagram_url = input.instagram_url || null;
          existingOwn.facebook_url = input.facebook_url || null;
          if (input.customization) {
            existingOwn.customization = {
              ...(existingOwn.customization || {}),
              ...input.customization,
            };
          }
          existingOwn.onboarding_completed = true;
          existingOwn.updated_at = new Date().toISOString();
          return { store: existingOwn };
        }

        const trialEnd = new Date(Date.now() + 15 * 24 * 60 * 60 * 1000);
        const newStore: Store = {
          id: storeId,
          owner_id: ctx.user.id,
          name: input.name,
          slug: finalSlug,
          description: input.description || "",
          description_ar: "",
          logo_url: input.logo_url || null,
          banner_url: input.banner_url || null,
          primary_color: input.primary_color,
          theme_universe: input.theme_universe || "parfum_oud_luxe",
          whatsapp_number: normalizedWa,
          whatsapp_template: DEFAULT_WHATSAPP_TEMPLATE,
          instagram_url: input.instagram_url || null,
          facebook_url: input.facebook_url || null,
          customization: input.customization || null,
          is_active: true,
          plan: "free",
          trial_ends_at: trialEnd.toISOString(),
          plan_expires_at: null,
          onboarding_completed: true,
          delivery_mode: "fixed",
          default_delivery_fee: 7,
          free_delivery_threshold: null,
          order_counter: 1000,
          created_at: new Date().toISOString(),
        };

        db.stores.unshift(newStore);
        return { store: newStore };
      });

      return NextResponse.json(result);
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: "Erreur Supabase" }, { status: 500 });
    }

    const payload = {
      owner_id: ctx.user.id,
      name: input.name,
      slug: input.slug,
      description: input.description,
      primary_color: input.primary_color,
      theme_universe: input.theme_universe || "parfum_oud_luxe",
      logo_url: input.logo_url || null,
      banner_url: input.banner_url || null,
      whatsapp_number: normalizedWa,
      whatsapp_template: DEFAULT_WHATSAPP_TEMPLATE,
      instagram_url: input.instagram_url || null,
      facebook_url: input.facebook_url || null,
      customization: input.customization || null,
      onboarding_completed: true,
    };

    if (ctx.store) {
      const { data, error } = await supabase
        .from("stores")
        .update(payload)
        .eq("id", ctx.store.id)
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      return NextResponse.json({ store: data });
    } else {
      const { data, error } = await supabase
        .from("stores")
        .insert(payload)
        .select()
        .single();

      if (error) {
        return NextResponse.json(
          {
            error:
              error.code === "23505"
                ? "Ce lien de boutique est déjà pris"
                : error.message,
          },
          { status: 400 }
        );
      }
      return NextResponse.json({ store: data });
    }
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
