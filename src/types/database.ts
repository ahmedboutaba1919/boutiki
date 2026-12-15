export type PlanType = "free" | "pro";
export type DeliveryMode = "fixed" | "by_governorate";
export type OrderStatus =
  | "new"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";
export type DiscountType = "percentage" | "fixed";
export type PaymentMethod = "virement" | "d17" | "cash";
export type UpgradeStatus = "pending" | "approved" | "rejected";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  role: "vendor" | "admin";
  created_at: string;
  updated_at?: string;
}

export interface StoreTrustPillar {
  id: string;
  icon: string;
  title_fr: string;
  title_ar?: string;
  sub_fr: string;
  sub_ar?: string;
}

export interface StoreFaqItem {
  id: string;
  question_fr: string;
  question_ar?: string;
  answer_fr: string;
  answer_ar?: string;
}

export interface StoreTestimonial {
  id: string;
  customer_name: string;
  city?: string;
  rating: number;
  comment_fr: string;
  comment_ar?: string;
  product_name?: string;
}

export type StoreDesignStyle =
  | "luxe_maison"
  | "minimal_chic"
  | "soft_beauty"
  | "medina_atelier"
  | "cyber_modern"
  | "boutique_pop"
  | "editorial_vogue"
  | "nordic_glass"
  | "royal_palace"
  | "organic_botanic"
  | "street_drop"
  | "gallery_monochrome"
  | "swiss_grid"
  | "luxury_lookbook"
  | "apothecary_lab"
  | "bento_studio"
  | "mediterranean_resort"
  | "gourmet_atelier"
  | "flagship_prestige"
  | "headless_editorial"
  | "quiet_luxury"
  | "clean_clinical"
  | "japandi_calm"
  | "kinetic_flagship"
  | "area_modular";

export type StoreFontLatin =
  | "inter"
  | "playfair"
  | "cormorant"
  | "poppins"
  | "montserrat"
  | "space_grotesk"
  | "lora"
  | "cinzel"
  | "raleway"
  | "dm_sans"
  | "outfit"
  | "bodoni_moda";

export type StoreFontArabic =
  | "cairo"
  | "amiri"
  | "tajawal"
  | "almarai"
  | "noto_naskh"
  | "readex_pro"
  | "changa"
  | "el_messiri"
  | "ibm_plex_arabic"
  | "reem_kufi";

export type StoreTextScale = "sm" | "md" | "lg" | "xl";
export type StoreHeadingStyle = "normal" | "bold" | "italic" | "uppercase";

export interface StoreCustomization {
  // 0. Style architectural du site (Template)
  design_style?: StoreDesignStyle;

  // 0B. Typographie FR & Arabe, dimensions, style & couleurs de chaque écriture
  font_latin?: StoreFontLatin;
  font_arabic?: StoreFontArabic;
  heading_font_size?: StoreTextScale;
  body_font_size?: "sm" | "md" | "lg";
  heading_style?: StoreHeadingStyle;
  body_weight?: "light" | "normal" | "medium";
  title_color?: string;
  accent_text_color?: string;
  body_text_color?: string;
  price_color?: string;
  button_text_color?: string;

  // 1. Barre d'annonce supérieure
  show_announcement?: boolean;
  announcement_text_fr?: string;
  announcement_text_ar?: string;
  announcement_right_fr?: string;
  announcement_right_ar?: string;

  // 2. Section Hero (Bannière principale)
  show_hero?: boolean;
  hero_badge_fr?: string;
  hero_badge_ar?: string;
  hero_title_fr?: string;
  hero_accent_fr?: string;
  hero_title_ar?: string;
  hero_accent_ar?: string;
  hero_subtitle_fr?: string;
  hero_subtitle_ar?: string;
  hero_cta_fr?: string;
  hero_cta_ar?: string;
  hero_layout?: "split" | "centered" | "compact";

  // 3. Bannière Vente Flash / Offre Spéciale
  show_flash_sale?: boolean;
  flash_title_fr?: string;
  flash_title_ar?: string;
  flash_subtitle_fr?: string;
  flash_subtitle_ar?: string;
  flash_promo_code?: string;
  flash_discount_label?: string;

  // 4. Capsule 4 Piliers de Réassurance
  show_trust_pillars?: boolean;
  trust_pillars?: StoreTrustPillar[];

  // 5. Section Catégories & Catalogue
  category_label_fr?: string;
  category_label_ar?: string;
  category_heading_fr?: string;
  category_heading_ar?: string;
  grid_columns_desktop?: 3 | 4 | 5;
  show_product_ratings?: boolean;
  card_cta_fr?: string;
  card_cta_ar?: string;

  // 6. Carte Éditoriale / Spotlight
  show_spotlight?: boolean;
  spotlight_badge_fr?: string;
  spotlight_title_fr?: string;
  spotlight_sub_fr?: string;
  spotlight_title_ar?: string;
  spotlight_sub_ar?: string;
  spotlight_cta_fr?: string;
  spotlight_cta_ar?: string;
  spotlight_image_url?: string | null;

  // 7. Avis Clients & Témoignages
  show_testimonials?: boolean;
  testimonials_title_fr?: string;
  testimonials_title_ar?: string;
  testimonials?: StoreTestimonial[];

  // 8. FAQ de la Boutique
  show_faq?: boolean;
  faq_title_fr?: string;
  faq_title_ar?: string;
  faqs?: StoreFaqItem[];

  // 9. Infos Boutique, Coordonnées, Réseaux Sociaux & Pied de page
  tiktok_url?: string;
  phone_contact?: string;
  email_contact?: string;
  physical_address?: string;
  google_maps_url?: string;
  opening_hours_fr?: string;
  opening_hours_ar?: string;
  about_story_fr?: string;
  about_story_ar?: string;
  return_policy_fr?: string;
  return_policy_ar?: string;
  footer_note_fr?: string;
  footer_note_ar?: string;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string;
  description_ar?: string | null;
  logo_url?: string | null;
  banner_url?: string | null;
  primary_color: string;
  theme_universe?: string | null;
  whatsapp_number: string;
  whatsapp_template: string;
  instagram_url?: string | null;
  facebook_url?: string | null;
  customization?: StoreCustomization | null;
  is_active: boolean;
  plan: PlanType;
  trial_ends_at?: string | null;
  plan_expires_at?: string | null;
  onboarding_completed: boolean;
  delivery_mode: DeliveryMode;
  default_delivery_fee: number;
  free_delivery_threshold?: number | null;
  order_counter: number;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  store_id: string;
  name: string;
  name_ar?: string | null;
  slug: string;
  icon?: string | null;
  description?: string | null;
  sort_order: number;
  created_at?: string;
}

export interface ProductImage {
  id: string;
  store_id: string;
  product_id: string;
  url: string;
  sort_order: number;
}

export interface ProductVariant {
  id: string;
  store_id: string;
  product_id: string;
  name: string;
  value: string;
  price_adjustment: number;
  stock?: number | null;
}

export interface Product {
  id: string;
  store_id: string;
  category_id?: string | null;
  name: string;
  name_ar?: string | null;
  description: string;
  description_ar?: string | null;
  price: number;
  compare_at_price?: number | null;
  stock?: number | null;
  track_stock: boolean;
  is_active: boolean;
  is_featured?: boolean;
  badge_text?: string | null;
  sort_order: number;
  created_at: string;
  updated_at?: string;
  images?: ProductImage[];
  variants?: ProductVariant[];
  category?: Category | null;
}

export interface PromoCode {
  id: string;
  store_id: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  expires_at?: string | null;
  max_uses?: number | null;
  uses_count: number;
  is_active: boolean;
  created_at: string;
}

export interface DeliveryZone {
  id: string;
  store_id: string;
  governorate: string;
  fee: number;
  is_active: boolean;
}

export interface OrderItem {
  id: string;
  store_id: string;
  order_id: string;
  product_id?: string | null;
  product_name: string;
  product_image?: string | null;
  variant_label?: string | null;
  unit_price: number;
  quantity: number;
  line_total: number;
}

export interface Order {
  id: string;
  store_id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  governorate: string;
  address: string;
  note?: string | null;
  status: OrderStatus;
  subtotal: number;
  delivery_fee: number;
  discount_amount: number;
  total: number;
  promo_code?: string | null;
  notification_channel?: "whatsapp" | "messenger";
  customer_messenger?: string | null;
  auto_message_text?: string | null;
  auto_message_sent_at?: string | null;
  created_at: string;
  updated_at?: string;
  items?: OrderItem[];
}

export interface UpgradeRequest {
  id: string;
  store_id: string;
  user_id: string;
  payment_method: PaymentMethod;
  reference_note?: string | null;
  phone: string;
  status: UpgradeStatus;
  admin_note?: string | null;
  created_at: string;
  reviewed_at?: string | null;
  store_name?: string;
  store_slug?: string;
  user_email?: string;
}

export interface CartItem {
  key: string; // productId + variantId
  productId: string;
  name: string;
  nameAr?: string | null;
  price: number;
  image?: string | null;
  variantId?: string | null;
  variantLabel?: string | null;
  quantity: number;
}

export interface AdminStoreSummary extends Store {
  owner_email: string;
  owner_name: string;
  orders_count: number;
  products_count: number;
}

export interface AdminAccountSummary {
  id: string;
  email: string;
  full_name: string;
  phone?: string | null;
  created_at: string;
  has_store: boolean;
  store: AdminStoreSummary | null;
}
