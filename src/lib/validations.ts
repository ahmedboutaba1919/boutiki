import { z } from "zod";
import { TUNISIA_GOVERNORATES } from "@/lib/constants";
import { isReservedSlug, isValidTunisianPhone } from "@/lib/utils";

const validGovernorates = new Set(TUNISIA_GOVERNORATES.map((g) => g.code));

export const tunisianPhoneSchema = z
  .string()
  .trim()
  .min(8, "Numéro de téléphone tunisien invalide (8 chiffres requis)")
  .refine((val) => isValidTunisianPhone(val), {
    message:
      "Entrez un numéro tunisien valide à 8 chiffres (ex: 98 123 456 ou +216 98 123 456)",
  });

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Le lien doit contenir au moins 3 caractères")
  .max(50, "Le lien ne doit pas dépasser 50 caractères")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Uniquement lettres minuscules, chiffres et tirets"
  )
  .refine((val) => !isReservedSlug(val), {
    message: "Ce nom de lien est réservé par la plateforme",
  });

export const createOrderSchema = z.object({
  storeSlug: z.string().min(1),
  customerName: z.string().trim().min(2, "Veuillez saisir votre nom complet").max(120),
  customerPhone: tunisianPhoneSchema,
  governorate: z
    .string()
    .trim()
    .refine((val) => validGovernorates.has(val), {
      message: "Veuillez sélectionner un gouvernorat valide",
    }),
  address: z.string().trim().min(4, "Veuillez saisir votre adresse complète").max(300),
  note: z.string().trim().max(500).optional().default(""),
  promoCode: z.string().trim().max(40).optional().default(""),
  notificationChannel: z
    .enum(["whatsapp", "messenger"])
    .optional()
    .default("whatsapp"),
  customerMessenger: z.string().trim().max(120).optional().default(""),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().nullable().optional(),
        quantity: z.number().int().min(1).max(99),
      })
    )
    .min(1, "Votre panier est vide")
    .max(50),
});

export const validatePromoSchema = z.object({
  storeSlug: z.string().min(1),
  code: z.string().trim().min(1).max(40),
  subtotal: z.number().min(0),
});

function isSafeHttpOrRelativeUrl(val: string): boolean {
  const trimmed = val.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/")) return !trimmed.startsWith("//");
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export const safeOptionalUrlSchema = z
  .string()
  .trim()
  .max(250)
  .refine(isSafeHttpOrRelativeUrl, {
    message: "Lien invalide (doit commencer par https:// ou http://)",
  })
  .optional()
  .default("");

export const safeNullableAssetUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(isSafeHttpOrRelativeUrl, {
    message: "URL d'image invalide",
  })
  .nullable()
  .optional();

export const storeCustomizationSchema = z
  .object({
    design_style: z
      .enum([
        "luxe_maison",
        "minimal_chic",
        "soft_beauty",
        "medina_atelier",
        "cyber_modern",
        "boutique_pop",
        "editorial_vogue",
        "nordic_glass",
        "royal_palace",
        "organic_botanic",
        "street_drop",
        "gallery_monochrome",
        "swiss_grid",
        "luxury_lookbook",
        "apothecary_lab",
        "bento_studio",
        "mediterranean_resort",
        "gourmet_atelier",
        "flagship_prestige",
        "headless_editorial",
        "quiet_luxury",
        "clean_clinical",
        "japandi_calm",
        "kinetic_flagship",
        "area_modular",
      ])
      .optional(),

    font_latin: z
      .enum([
        "inter",
        "playfair",
        "cormorant",
        "poppins",
        "montserrat",
        "space_grotesk",
        "lora",
        "cinzel",
        "raleway",
        "dm_sans",
        "outfit",
        "bodoni_moda",
      ])
      .optional(),
    font_arabic: z
      .enum([
        "cairo",
        "amiri",
        "tajawal",
        "almarai",
        "noto_naskh",
        "readex_pro",
        "changa",
        "el_messiri",
        "ibm_plex_arabic",
        "reem_kufi",
      ])
      .optional(),
    heading_font_size: z.enum(["sm", "md", "lg", "xl"]).optional(),
    body_font_size: z.enum(["sm", "md", "lg"]).optional(),
    heading_style: z.enum(["normal", "bold", "italic", "uppercase"]).optional(),
    body_weight: z.enum(["light", "normal", "medium"]).optional(),
    title_color: z
      .string()
      .trim()
      .regex(/^$|^#[0-9A-Fa-f]{6}$/, "Couleur invalide")
      .optional(),
    accent_text_color: z
      .string()
      .trim()
      .regex(/^$|^#[0-9A-Fa-f]{6}$/, "Couleur invalide")
      .optional(),
    body_text_color: z
      .string()
      .trim()
      .regex(/^$|^#[0-9A-Fa-f]{6}$/, "Couleur invalide")
      .optional(),
    price_color: z
      .string()
      .trim()
      .regex(/^$|^#[0-9A-Fa-f]{6}$/, "Couleur invalide")
      .optional(),
    button_text_color: z
      .string()
      .trim()
      .regex(/^$|^#[0-9A-Fa-f]{6}$/, "Couleur invalide")
      .optional(),

    show_announcement: z.boolean().optional(),
    announcement_text_fr: z.string().trim().max(200).optional(),
    announcement_text_ar: z.string().trim().max(200).optional(),
    announcement_right_fr: z.string().trim().max(120).optional(),
    announcement_right_ar: z.string().trim().max(120).optional(),

    show_hero: z.boolean().optional(),
    hero_badge_fr: z.string().trim().max(100).optional(),
    hero_badge_ar: z.string().trim().max(100).optional(),
    hero_title_fr: z.string().trim().max(140).optional(),
    hero_accent_fr: z.string().trim().max(140).optional(),
    hero_title_ar: z.string().trim().max(140).optional(),
    hero_accent_ar: z.string().trim().max(140).optional(),
    hero_subtitle_fr: z.string().trim().max(400).optional(),
    hero_subtitle_ar: z.string().trim().max(400).optional(),
    hero_cta_fr: z.string().trim().max(80).optional(),
    hero_cta_ar: z.string().trim().max(80).optional(),
    hero_layout: z.enum(["split", "centered", "compact"]).optional(),

    show_flash_sale: z.boolean().optional(),
    flash_title_fr: z.string().trim().max(160).optional(),
    flash_title_ar: z.string().trim().max(160).optional(),
    flash_subtitle_fr: z.string().trim().max(250).optional(),
    flash_subtitle_ar: z.string().trim().max(250).optional(),
    flash_promo_code: z.string().trim().max(40).optional(),
    flash_discount_label: z.string().trim().max(40).optional(),

    show_trust_pillars: z.boolean().optional(),
    trust_pillars: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          icon: z.string().trim().min(1).max(40),
          title_fr: z.string().trim().min(1).max(80),
          title_ar: z.string().trim().max(80).optional().default(""),
          sub_fr: z.string().trim().max(120).default(""),
          sub_ar: z.string().trim().max(120).optional().default(""),
        })
      )
      .max(6)
      .optional(),

    category_label_fr: z.string().trim().max(80).optional(),
    category_label_ar: z.string().trim().max(80).optional(),
    category_heading_fr: z.string().trim().max(140).optional(),
    category_heading_ar: z.string().trim().max(140).optional(),
    grid_columns_desktop: z.union([z.literal(3), z.literal(4), z.literal(5)]).optional(),
    show_product_ratings: z.boolean().optional(),
    card_cta_fr: z.string().trim().max(60).optional(),
    card_cta_ar: z.string().trim().max(60).optional(),

    show_spotlight: z.boolean().optional(),
    spotlight_badge_fr: z.string().trim().max(80).optional(),
    spotlight_title_fr: z.string().trim().max(140).optional(),
    spotlight_sub_fr: z.string().trim().max(300).optional(),
    spotlight_title_ar: z.string().trim().max(140).optional(),
    spotlight_sub_ar: z.string().trim().max(300).optional(),
    spotlight_cta_fr: z.string().trim().max(60).optional(),
    spotlight_cta_ar: z.string().trim().max(60).optional(),
    spotlight_image_url: safeNullableAssetUrlSchema,

    show_testimonials: z.boolean().optional(),
    testimonials_title_fr: z.string().trim().max(140).optional(),
    testimonials_title_ar: z.string().trim().max(140).optional(),
    testimonials: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          customer_name: z.string().trim().min(1).max(80),
          city: z.string().trim().max(60).optional().default(""),
          rating: z.coerce.number().min(1).max(5).default(5),
          comment_fr: z.string().trim().min(1).max(400),
          comment_ar: z.string().trim().max(400).optional().default(""),
          product_name: z.string().trim().max(100).optional().default(""),
        })
      )
      .max(12)
      .optional(),

    show_faq: z.boolean().optional(),
    faq_title_fr: z.string().trim().max(140).optional(),
    faq_title_ar: z.string().trim().max(140).optional(),
    faqs: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          question_fr: z.string().trim().min(1).max(200),
          question_ar: z.string().trim().max(200).optional().default(""),
          answer_fr: z.string().trim().min(1).max(600),
          answer_ar: z.string().trim().max(600).optional().default(""),
        })
      )
      .max(15)
      .optional(),

    tiktok_url: safeOptionalUrlSchema,
    phone_contact: z.string().trim().max(40).optional(),
    email_contact: z.string().trim().max(120).optional(),
    physical_address: z.string().trim().max(250).optional(),
    google_maps_url: safeOptionalUrlSchema,
    opening_hours_fr: z.string().trim().max(120).optional(),
    opening_hours_ar: z.string().trim().max(120).optional(),
    about_story_fr: z.string().trim().max(1500).optional(),
    about_story_ar: z.string().trim().max(1500).optional(),
    return_policy_fr: z.string().trim().max(600).optional(),
    return_policy_ar: z.string().trim().max(600).optional(),
    footer_note_fr: z.string().trim().max(200).optional(),
    footer_note_ar: z.string().trim().max(200).optional(),
  })
  .optional()
  .nullable();

export const onboardingSchema = z.object({
  name: z.string().trim().min(2, "Nom de boutique requis").max(80),
  slug: slugSchema,
  description: z.string().trim().max(300).optional().default(""),
  primary_color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Couleur hexadécimale invalide")
    .default("#D4AF37"),
  theme_universe: z.string().trim().max(60).optional().default("parfum_oud_luxe"),
  logo_url: safeNullableAssetUrlSchema,
  banner_url: safeNullableAssetUrlSchema,
  whatsapp_number: tunisianPhoneSchema,
  instagram_url: safeOptionalUrlSchema,
  facebook_url: safeOptionalUrlSchema,
  categories: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(60),
        name_ar: z.string().trim().max(60).optional().nullable(),
        icon: z.string().trim().max(40).optional().nullable(),
      })
    )
    .max(25)
    .optional(),
  customization: storeCustomizationSchema,
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Nom du produit requis").max(140),
  name_ar: z.string().trim().max(140).optional().nullable(),
  description: z.string().trim().max(2500).optional().default(""),
  description_ar: z.string().trim().max(2500).optional().nullable(),
  price: z.coerce.number().min(0, "Le prix doit être positif").max(999999),
  compare_at_price: z.coerce.number().min(0).max(999999).nullable().optional(),
  category_id: z.string().nullable().optional(),
  track_stock: z.boolean().default(false),
  stock: z.coerce.number().int().min(0).nullable().optional(),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().optional().default(false),
  badge_text: z.string().trim().max(50).nullable().optional(),
  images: z
    .array(
      z
        .string()
        .trim()
        .min(1)
        .max(500)
        .refine(isSafeHttpOrRelativeUrl, "URL d'image invalide")
    )
    .max(5)
    .default([]),
  variants: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(50),
        value: z.string().trim().min(1).max(60),
        price_adjustment: z.coerce.number().min(-9999).max(9999).default(0),
        stock: z.coerce.number().int().min(0).nullable().optional(),
      })
    )
    .max(30)
    .default([]),
});

export const promoCodeSchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, "Minimum 2 caractères")
    .max(30)
    .regex(/^[A-Z0-9_-]+$/, "Lettres majuscules, chiffres, - ou _"),
  discount_type: z.enum(["percentage", "fixed"]),
  discount_value: z.coerce.number().positive("La valeur doit être supérieure à 0"),
  expires_at: z.string().nullable().optional(),
  max_uses: z.coerce.number().int().positive().nullable().optional(),
  is_active: z.boolean().default(true),
});

export const deliverySettingsSchema = z.object({
  delivery_mode: z.enum(["fixed", "by_governorate"]),
  default_delivery_fee: z.coerce.number().min(0).max(500),
  free_delivery_threshold: z.coerce.number().min(0).max(100000).nullable().optional(),
  zones: z
    .array(
      z.object({
        governorate: z.string().min(1),
        fee: z.coerce.number().min(0).max(500),
        is_active: z.boolean().default(true),
      })
    )
    .optional(),
});

export const storeSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: slugSchema,
  description: z.string().trim().max(500).optional().default(""),
  description_ar: z.string().trim().max(500).optional().default(""),
  logo_url: safeNullableAssetUrlSchema,
  banner_url: safeNullableAssetUrlSchema,
  primary_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  theme_universe: z.string().trim().max(60).optional().default("parfum_oud_luxe"),
  whatsapp_number: tunisianPhoneSchema,
  whatsapp_template: z.string().trim().min(10).max(2000),
  instagram_url: safeOptionalUrlSchema,
  facebook_url: safeOptionalUrlSchema,
  free_delivery_threshold: z.coerce.number().min(0).max(100000).nullable().optional(),
  default_delivery_fee: z.coerce.number().min(0).max(500).optional(),
  customization: storeCustomizationSchema,
});

export const upgradeRequestSchema = z.object({
  payment_method: z.enum(["virement", "d17", "cash"]),
  phone: tunisianPhoneSchema,
  reference_note: z.string().trim().max(400).optional().default(""),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum([
    "new",
    "confirmed",
    "shipped",
    "delivered",
    "returned",
    "cancelled",
  ]),
});
