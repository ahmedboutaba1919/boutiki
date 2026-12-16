import { NextResponse } from "next/server";
import { onboardingSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { mutateLocalDb } from "@/lib/local-store";
import { normalizeTunisianPhone, slugify } from "@/lib/utils";
import { DEFAULT_WHATSAPP_TEMPLATE, getStoreUniverse } from "@/lib/constants";
import type { Category, Store } from "@/types/database";

export async function POST(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx) {
      return NextResponse.json(
        { error: "Session expirée. Veuillez vous reconnecter." },
        { status: 401 }
      );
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

    if (!isSupabaseConfigured()) {
      if (process.env.VERCEL) {
        return NextResponse.json(
          {
            error:
              "Configuration Supabase manquante sur Vercel (ajoutez NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY et SUPABASE_SERVICE_ROLE_KEY dans Vercel → Settings → Environment Variables).",
          },
          { status: 500 }
        );
      }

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

        const existingStoreCats = db.categories.filter(
          (c) => c.store_id === storeId
        );
        if (
          existingStoreCats.length === 0 ||
          (input.categories && input.categories.length > 0)
        ) {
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
          customization: input.customization || {},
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

    // Ensure the user's profile row exists in public.profiles (prevents FK violation if user registered before trigger/schema)
    const adminClient = createAdminSupabaseClient();
    const dbClient = adminClient || supabase;
    await dbClient.from("profiles").upsert(
      {
        id: ctx.user.id,
        email: ctx.user.email,
        full_name: ctx.user.full_name || ctx.user.email.split("@")[0] || "Vendeur",
        role: ctx.isAdmin ? "admin" : "vendor",
      },
      { onConflict: "id" }
    );

    const basePayload = {
      owner_id: ctx.user.id,
      name: input.name,
      slug: input.slug.toLowerCase(),
      description: input.description || "",
      primary_color: input.primary_color,
      theme_universe: input.theme_universe || "parfum_oud_luxe",
      logo_url: input.logo_url || null,
      banner_url: input.banner_url || null,
      whatsapp_number: normalizedWa,
      whatsapp_template: DEFAULT_WHATSAPP_TEMPLATE,
      instagram_url: input.instagram_url || null,
      facebook_url: input.facebook_url || null,
      onboarding_completed: true,
    };

    const fullPayload = {
      ...basePayload,
      customization: input.customization || {},
    };

    let savedStore: Store | null = null;

    if (ctx.store) {
      let { data, error } = await dbClient
        .from("stores")
        .update(fullPayload)
        .eq("id", ctx.store.id)
        .select()
        .single();

      // Fallback if customization column has not yet been migrated in Supabase
      if (error && /customization/i.test(error.message)) {
        const retry = await dbClient
          .from("stores")
          .update(basePayload)
          .eq("id", ctx.store.id)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        console.error("Onboarding update store error:", error);
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      savedStore = data as Store;
    } else {
      let { data, error } = await dbClient
        .from("stores")
        .insert(fullPayload)
        .select()
        .single();

      if (error && /customization/i.test(error.message)) {
        const retry = await dbClient
          .from("stores")
          .insert(basePayload)
          .select()
          .single();
        data = retry.data;
        error = retry.error;
      }

      if (error) {
        console.error("Onboarding insert store error:", error);
        return NextResponse.json(
          {
            error:
              error.code === "23505"
                ? "Ce lien de boutique est déjà pris — essayez un autre nom/slug."
                : error.message,
          },
          { status: 400 }
        );
      }
      savedStore = data as Store;
    }

    // Seed the vendor's chosen categories into Supabase categories table
    if (savedStore && chosenCategories.length > 0) {
      const { count: existingCatCount } = await dbClient
        .from("categories")
        .select("id", { count: "exact", head: true })
        .eq("store_id", savedStore.id);

      if ((existingCatCount || 0) === 0) {
        const catRows = chosenCategories.map((catItem, idx) => ({
          store_id: savedStore!.id,
          name: catItem.name.trim(),
          name_ar: catItem.name_ar?.trim() || null,
          slug: `${slugify(catItem.name) || "cat"}-${idx + 1}`,
          icon: catItem.icon || "sparkles",
          sort_order: idx + 1,
        }));

        const { error: catErr } = await dbClient
          .from("categories")
          .insert(catRows);

        if (catErr && /icon/i.test(catErr.message)) {
          await dbClient.from("categories").insert(
            catRows.map(({ icon: _ignored, ...rest }) => {
              void _ignored;
              return rest;
            })
          );
        }
      }
    }

    return NextResponse.json({ store: savedStore });
  } catch (err) {
    console.error("Onboarding route unexpected error:", err);
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? `Erreur serveur : ${err.message}`
            : "Erreur serveur lors de la création de la boutique",
      },
      { status: 500 }
    );
  }
}
