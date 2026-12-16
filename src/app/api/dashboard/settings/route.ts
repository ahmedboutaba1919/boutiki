import { NextResponse } from "next/server";
import { storeCustomizationSchema, storeSettingsSchema } from "@/lib/validations";
import { getVendorContext } from "@/lib/data-service";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { mutateLocalDb } from "@/lib/local-store";
import { normalizeTunisianPhone } from "@/lib/utils";

export async function PATCH(request: Request) {
  try {
    const ctx = await getVendorContext();
    if (!ctx || !ctx.store) {
      return NextResponse.json({ error: "Non autorisé" }, { status: 401 });
    }

    const body = await request.json();

    // Support partial live customization update from storefront or full settings form
    const fullPayload = {
      name: body.name ?? ctx.store.name,
      slug: body.slug ?? ctx.store.slug,
      description: body.description ?? ctx.store.description ?? "",
      description_ar: body.description_ar ?? ctx.store.description_ar ?? "",
      logo_url:
        body.logo_url !== undefined ? body.logo_url : ctx.store.logo_url ?? null,
      banner_url:
        body.banner_url !== undefined
          ? body.banner_url
          : ctx.store.banner_url ?? null,
      primary_color: body.primary_color ?? ctx.store.primary_color ?? "#D4AF37",
      theme_universe:
        body.theme_universe ?? ctx.store.theme_universe ?? "parfum_oud_luxe",
      whatsapp_number: body.whatsapp_number ?? ctx.store.whatsapp_number,
      whatsapp_template: body.whatsapp_template ?? ctx.store.whatsapp_template,
      instagram_url:
        body.instagram_url !== undefined
          ? body.instagram_url
          : ctx.store.instagram_url ?? "",
      facebook_url:
        body.facebook_url !== undefined
          ? body.facebook_url
          : ctx.store.facebook_url ?? "",
      free_delivery_threshold:
        body.free_delivery_threshold !== undefined
          ? body.free_delivery_threshold
          : ctx.store.free_delivery_threshold ?? null,
      default_delivery_fee:
        body.default_delivery_fee !== undefined
          ? body.default_delivery_fee
          : ctx.store.default_delivery_fee,
      customization:
        body.customization !== undefined
          ? {
              ...(ctx.store.customization || {}),
              ...(body.customization || {}),
            }
          : ctx.store.customization || null,
    };

    const parsed = storeSettingsSchema.safeParse(fullPayload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Paramètres invalides" },
        { status: 400 }
      );
    }

    const parsedCustom = storeCustomizationSchema.safeParse(
      fullPayload.customization
    );
    const cleanCustomization = parsedCustom.success
      ? parsedCustom.data
      : ctx.store.customization || null;

    const input = parsed.data;
    const normalizedWa = normalizeTunisianPhone(input.whatsapp_number);

    if (!isSupabaseConfigured()) {
      const result = mutateLocalDb((db) => {
        const conflict = db.stores.some(
          (s) =>
            s.slug.toLowerCase() === input.slug.toLowerCase() &&
            s.id !== ctx.store!.id
        );
        if (conflict) {
          return {
            error: "Ce lien de boutique est déjà utilisé",
            status: 409 as const,
          };
        }

        const st = db.stores.find((s) => s.id === ctx.store!.id);
        if (!st) return { error: "Boutique introuvable", status: 404 as const };

        st.name = input.name;
        st.slug = input.slug;
        st.description = input.description;
        st.description_ar = input.description_ar;
        st.logo_url = input.logo_url ?? null;
        st.banner_url = input.banner_url ?? null;
        st.primary_color = input.primary_color;
        st.theme_universe =
          input.theme_universe || st.theme_universe || "parfum_oud_luxe";
        st.whatsapp_number = normalizedWa;
        st.whatsapp_template = input.whatsapp_template;
        st.instagram_url = input.instagram_url || null;
        st.facebook_url = input.facebook_url || null;
        if (input.free_delivery_threshold !== undefined) {
          st.free_delivery_threshold = input.free_delivery_threshold;
        }
        if (input.default_delivery_fee !== undefined) {
          st.default_delivery_fee = input.default_delivery_fee;
        }
        st.customization = cleanCustomization;
        st.updated_at = new Date().toISOString();
        return { store: st };
      });

      if ("error" in result) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status }
        );
      }
      return NextResponse.json(result);
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return NextResponse.json({ error: "Erreur" }, { status: 500 });

    const baseUpdate = {
      name: input.name,
      slug: input.slug,
      description: input.description,
      description_ar: input.description_ar,
      logo_url: input.logo_url ?? null,
      banner_url: input.banner_url ?? null,
      primary_color: input.primary_color,
      theme_universe: input.theme_universe || "parfum_oud_luxe",
      whatsapp_number: normalizedWa,
      whatsapp_template: input.whatsapp_template,
      instagram_url: input.instagram_url || null,
      facebook_url: input.facebook_url || null,
      ...(input.free_delivery_threshold !== undefined
        ? { free_delivery_threshold: input.free_delivery_threshold }
        : {}),
      ...(input.default_delivery_fee !== undefined
        ? { default_delivery_fee: input.default_delivery_fee }
        : {}),
    };

    let { data, error } = await supabase
      .from("stores")
      .update({
        ...baseUpdate,
        customization: cleanCustomization || {},
      })
      .eq("id", ctx.store.id)
      .select()
      .single();

    if (error && /customization/i.test(error.message)) {
      const retry = await supabase
        .from("stores")
        .update(baseUpdate)
        .eq("id", ctx.store.id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json(
        {
          error:
            error.code === "23505"
              ? "Ce lien de boutique est déjà utilisé"
              : error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      store: { ...data, customization: cleanCustomization },
    });
  } catch {
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}
