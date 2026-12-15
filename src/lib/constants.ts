import type {
  OrderStatus,
  Store,
  StoreCustomization,
  StoreDesignStyle,
  StoreFaqItem,
  StoreFontArabic,
  StoreFontLatin,
  StoreTestimonial,
  StoreTextScale,
  StoreTrustPillar,
} from "@/types/database";

export interface Governorate {
  code: string;
  fr: string;
  ar: string;
}

export const TUNISIA_GOVERNORATES: Governorate[] = [
  { code: "Tunis", fr: "Tunis", ar: "تونس" },
  { code: "Ariana", fr: "Ariana", ar: "أريانة" },
  { code: "Ben Arous", fr: "Ben Arous", ar: "بن عروس" },
  { code: "Manouba", fr: "Manouba", ar: "منوبة" },
  { code: "Nabeul", fr: "Nabeul", ar: "نابل" },
  { code: "Zaghouan", fr: "Zaghouan", ar: "زغوان" },
  { code: "Bizerte", fr: "Bizerte", ar: "بنزرت" },
  { code: "Béja", fr: "Béja", ar: "باجة" },
  { code: "Jendouba", fr: "Jendouba", ar: "جندوبة" },
  { code: "Le Kef", fr: "Le Kef", ar: "الكاف" },
  { code: "Siliana", fr: "Siliana", ar: "سليانة" },
  { code: "Sousse", fr: "Sousse", ar: "سوسة" },
  { code: "Monastir", fr: "Monastir", ar: "المنستير" },
  { code: "Mahdia", fr: "Mahdia", ar: "المهدية" },
  { code: "Sfax", fr: "Sfax", ar: "صفاقس" },
  { code: "Kairouan", fr: "Kairouan", ar: "القيروان" },
  { code: "Kasserine", fr: "Kasserine", ar: "القصرين" },
  { code: "Sidi Bouzid", fr: "Sidi Bouzid", ar: "سيدي بوزيد" },
  { code: "Gabès", fr: "Gabès", ar: "قابس" },
  { code: "Médenine", fr: "Médenine", ar: "مدنين" },
  { code: "Tataouine", fr: "Tataouine", ar: "تطاوين" },
  { code: "Gafsa", fr: "Gafsa", ar: "قفصة" },
  { code: "Tozeur", fr: "Tozeur", ar: "توزر" },
  { code: "Kébili", fr: "Kébili", ar: "قبلي" },
];

export const ORDER_STATUS_LIST: OrderStatus[] = [
  "new",
  "confirmed",
  "shipped",
  "delivered",
  "returned",
  "cancelled",
];

export const ORDER_STATUS_STYLES: Record<
  OrderStatus,
  { bg: string; text: string; dot: string }
> = {
  new: {
    bg: "bg-amber-100/90 border-amber-200",
    text: "text-amber-800",
    dot: "bg-amber-500",
  },
  confirmed: {
    bg: "bg-emerald-100/90 border-emerald-200",
    text: "text-emerald-800",
    dot: "bg-emerald-500",
  },
  shipped: {
    bg: "bg-blue-100/90 border-blue-200",
    text: "text-blue-800",
    dot: "bg-blue-500",
  },
  delivered: {
    bg: "bg-teal-100/90 border-teal-200",
    text: "text-teal-800",
    dot: "bg-teal-500",
  },
  returned: {
    bg: "bg-purple-100/90 border-purple-200",
    text: "text-purple-800",
    dot: "bg-purple-500",
  },
  cancelled: {
    bg: "bg-rose-100/90 border-rose-200",
    text: "text-rose-800",
    dot: "bg-rose-500",
  },
};

export const STORE_COLOR_PRESETS = [
  { name: "Or Champagne (Luxe)", value: "#D4AF37" },
  { name: "Boutiki Violet", value: "#5B3CF5" },
  { name: "Or Rose (Beauté)", value: "#E09F87" },
  { name: "Émeraude", value: "#059669" },
  { name: "Terre Ambrée", value: "#D97706" },
  { name: "Rose Corail", value: "#E11D48" },
  { name: "Bleu Sidi Bou", value: "#0284C7" },
  { name: "Bronze Couture", value: "#C5A059" },
];

export type StorePatternType =
  | "silk"
  | "atelier"
  | "diagonal"
  | "marble"
  | "aurora"
  | "travertine"
  | "linen"
  | "fluted"
  | "terrazzo";

export type StoreBackgroundCategoryId =
  | "parfum"
  | "beaute"
  | "mode"
  | "bijoux"
  | "maison_deco"
  | "tech_street"
  | "bio_gourmet"
  | "bebe_multi";

export interface StoreBackgroundCategory {
  id: StoreBackgroundCategoryId;
  labelFr: string;
  labelAr: string;
  descFr: string;
  descAr: string;
}

export const STORE_BACKGROUND_CATEGORIES: StoreBackgroundCategory[] = [
  {
    id: "parfum",
    labelFr: "Parfumerie & Oud",
    labelAr: "عطور وعود",
    descFr: "Sombres dorés, albâtre fumé & velours royal",
    descAr: "خلفيات داكنة ذهبية، رخام مدخن ومخمل فاخر",
  },
  {
    id: "beaute",
    labelFr: "Beauté & Soins",
    labelAr: "تجميل وعناية",
    descFr: "Argile apothicaire, porcelaine rose & brume douce",
    descAr: "طين ناعم، بورسلان وردي وألوان هادئة للعناية",
  },
  {
    id: "mode",
    labelFr: "Mode & Couture",
    labelAr: "أزياء وموضة",
    descFr: "Lin éditorial, ivoire couture & graphite défilé",
    descAr: "كتان طبيعي، عاجي أنيق وغرافيت عصري للأزياء",
  },
  {
    id: "bijoux",
    labelFr: "Bijoux & Montres",
    labelAr: "مجوهرات وساعات",
    descFr: "Bleu nuit joaillerie, marbre Carrare & émeraude",
    descAr: "أزرق ليلي، رخام أبيض وزمرّد للمجوهرات",
  },
  {
    id: "maison_deco",
    labelFr: "Maison & Artisanat",
    labelAr: "ديكور وصناعة تقليدية",
    descFr: "Travertin architectural, terre cuite & bleu Sidi Bou",
    descAr: "حجر ترافرتين، طين تقليدي وأزرق متوسطي",
  },
  {
    id: "tech_street",
    labelFr: "High-Tech & Street",
    labelAr: "تكنولوجيا وستريت",
    descFr: "Titane brossé studio, carbone néon & béton urbain",
    descAr: "تيتانيوم مصقول، كربون نيون وخرسانة عصرية",
  },
  {
    id: "bio_gourmet",
    labelFr: "Bio, Café & Gourmet",
    labelAr: "طبيعي، قهوة وحلويات",
    descFr: "Matcha céramique, feuille d'olivier & cacao doré",
    descAr: "ماتشا سيراميك، ورق زيتون وكاكاو دافئ",
  },
  {
    id: "bebe_multi",
    labelFr: "Bébé & Multi-Boutique",
    labelAr: "أطفال ومتجر شامل",
    descFr: "Nuage pastel, porcelaine épurée & noir platine",
    descAr: "باستيل ناعم، بورسلان نقي وأسود بلاتيني",
  },
];

export function getStorePatternClass(
  pattern: StorePatternType | undefined,
  isDark: boolean
): string {
  if (pattern === "atelier") {
    return isDark ? "store-pattern-atelier-dark" : "store-pattern-atelier-light";
  }
  if (pattern === "diagonal") {
    return isDark
      ? "store-pattern-diagonal-dark"
      : "store-pattern-diagonal-light";
  }
  if (pattern === "marble") {
    return isDark ? "store-pattern-marble-dark" : "store-pattern-marble-light";
  }
  if (pattern === "aurora") {
    return isDark ? "store-pattern-aurora-dark" : "store-pattern-aurora-light";
  }
  if (pattern === "travertine") {
    return isDark
      ? "store-pattern-travertine-dark"
      : "store-pattern-travertine-light";
  }
  if (pattern === "linen") {
    return isDark ? "store-pattern-linen-dark" : "store-pattern-linen-light";
  }
  if (pattern === "fluted") {
    return isDark ? "store-pattern-fluted-dark" : "store-pattern-fluted-light";
  }
  if (pattern === "terrazzo") {
    return isDark
      ? "store-pattern-terrazzo-dark"
      : "store-pattern-terrazzo-light";
  }
  return isDark ? "store-pattern-silk-dark" : "store-pattern-silk-light";
}

export interface StoreUniversePreset {
  id: string;
  nameFr: string;
  nameAr: string;
  sectorFr: string;
  sectorAr: string;
  categoryGroup?: StoreBackgroundCategoryId;
  inspirationTag?: string;
  mode: "dark" | "light";
  pattern: StorePatternType;
  defaultAccent: string;
  pageBg: string;
  heroBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textMuted: string;
  buttonGradient: string;
  buttonText: string;
  badgeText: string;
  heroTitleFr: string;
  heroAccentFr: string;
  heroTitleAr: string;
  heroAccentAr: string;
  categoryHeadingFr: string;
  categoryHeadingAr: string;
  spotlightTitleFr: string;
  spotlightSubFr: string;
  spotlightTitleAr: string;
  spotlightSubAr: string;
  defaultCategories: { fr: string; ar: string; icon: string }[];
  previewGradient: string;
}

export const STORE_UNIVERSE_PRESETS: StoreUniversePreset[] = [
  {
    id: "parfum_oud_luxe",
    nameFr: "Obsidienne & Soie d'Or",
    nameAr: "أوبسيديان وحرير ذهبي",
    sectorFr: "Parfumerie & Oud",
    sectorAr: "عطور وعود فاخر",
    mode: "dark",
    pattern: "silk",
    defaultAccent: "#D8B35C",
    pageBg:
      "radial-gradient(ellipse 75% 42% at 15% 0%, rgba(216, 179, 92, 0.13) 0%, transparent 62%), radial-gradient(ellipse 60% 45% at 88% 24%, rgba(168, 122, 42, 0.10) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 50% 95%, rgba(216, 179, 92, 0.07) 0%, transparent 70%), linear-gradient(180deg, #070606 0%, #0E0B09 46%, #090706 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 76% 42%, rgba(216, 179, 92, 0.24) 0%, rgba(154, 110, 32, 0.08) 44%, transparent 74%), radial-gradient(ellipse 46% 52% at 12% 18%, rgba(255, 240, 200, 0.06) 0%, transparent 65%), linear-gradient(135deg, #090706 0%, #15100B 48%, #0A0806 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(28, 22, 17, 0.90) 0%, rgba(16, 13, 10, 0.96) 100%)",
    cardBorder: "rgba(216, 179, 92, 0.22)",
    textPrimary: "#FAF6EE",
    textMuted: "#B7AA98",
    buttonGradient:
      "linear-gradient(135deg, #EDD28B 0%, #CFA347 52%, #A67B20 100%)",
    buttonText: "#140F07",
    badgeText: "★ Bestseller",
    heroTitleFr: "L'élégance",
    heroAccentFr: "à portée de main",
    heroTitleAr: "الأناقة والفخامة",
    heroAccentAr: "في كل قطرة",
    categoryHeadingFr: "Trouvez votre parfum",
    categoryHeadingAr: "اختر عطرك المفضل",
    spotlightTitleFr: "L'art du parfum",
    spotlightSubFr: "Une touche de luxe au quotidien",
    spotlightTitleAr: "فن العطور الفاخرة",
    spotlightSubAr: "لمسة من الرقي كل يوم",
    defaultCategories: [
      { fr: "Femme", ar: "نسائي", icon: "sparkles" },
      { fr: "Homme", ar: "رجالي", icon: "crown" },
      { fr: "Mixte & Oud", ar: "عود ومختلط", icon: "flame" },
      { fr: "Éditions Luxe", ar: "إصدارات خاصة", icon: "gem" },
      { fr: "Coffrets Cadeaux", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(237, 210, 139, 0.55) 0%, transparent 55%), linear-gradient(135deg, #090706 0%, #20170E 60%, #9E7422 100%)",
  },
  {
    id: "cosmetique_beaute_rose",
    nameFr: "Nacre Rosée & Or Champagne",
    nameAr: "لؤلؤ وردي وذهب ناعم",
    sectorFr: "Cosmétiques & Beauté",
    sectorAr: "تجميل وعناية بالبشرة",
    mode: "light",
    pattern: "silk",
    defaultAccent: "#B85D68",
    pageBg:
      "radial-gradient(ellipse 70% 45% at 15% 0%, rgba(236, 184, 178, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 88% 22%, rgba(244, 214, 198, 0.38) 0%, transparent 64%), linear-gradient(180deg, #FFFDFC 0%, #FBF5F4 52%, #F6ECEA 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 70% at 78% 42%, rgba(232, 168, 160, 0.34) 0%, rgba(248, 224, 212, 0.16) 46%, transparent 74%), radial-gradient(ellipse 50% 55% at 14% 24%, rgba(255, 255, 255, 0.85) 0%, transparent 70%), linear-gradient(135deg, #FFF9F8 0%, #F9ECEA 52%, #F3E0DD 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(254, 250, 249, 0.98) 100%)",
    cardBorder: "rgba(184, 93, 104, 0.16)",
    textPrimary: "#231418",
    textMuted: "#796066",
    buttonGradient:
      "linear-gradient(135deg, #CC737D 0%, #B35562 55%, #943E4B 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Coup de cœur",
    heroTitleFr: "Révélez votre",
    heroAccentFr: "éclat naturel",
    heroTitleAr: "اكشفي عن",
    heroAccentAr: "جمالك الطبيعي",
    categoryHeadingFr: "Vos rituels beauté",
    categoryHeadingAr: "روتين جمالك",
    spotlightTitleFr: "Soin & Éclat",
    spotlightSubFr: "Des formules d'exception pour votre peau",
    spotlightTitleAr: "عناية وإشراقة",
    spotlightSubAr: "تركيبات فاخرة لبشرتك",
    defaultCategories: [
      { fr: "Soins Visage", ar: "عناية بالوجه", icon: "sparkles" },
      { fr: "Maquillage", ar: "مكياج", icon: "heart" },
      { fr: "Soins Corps", ar: "عناية بالجسم", icon: "flame" },
      { fr: "Cheveux", ar: "الشعر", icon: "crown" },
      { fr: "Packs Beauté", ar: "باقات التجميل", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 80% 30%, rgba(232, 168, 160, 0.65) 0%, transparent 55%), linear-gradient(135deg, #FFF9F8 0%, #F4DFDC 55%, #C66D78 100%)",
  },
  {
    id: "mode_haute_couture",
    nameFr: "Velours Anthracite & Champagne",
    nameAr: "فحم مخملي وشامبانيا",
    sectorFr: "Mode & Prêt-à-Porter",
    sectorAr: "أزياء وملابس جاهزة",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#D2B480",
    pageBg:
      "radial-gradient(ellipse 72% 44% at 84% 8%, rgba(210, 180, 128, 0.11) 0%, transparent 60%), radial-gradient(ellipse 58% 45% at 14% 48%, rgba(148, 163, 184, 0.08) 0%, transparent 62%), linear-gradient(180deg, #08090D 0%, #10121A 52%, #090A0E 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 74% 44%, rgba(210, 180, 128, 0.21) 0%, rgba(148, 163, 184, 0.06) 46%, transparent 74%), linear-gradient(135deg, #0B0D13 0%, #161924 50%, #0A0B10 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(24, 27, 36, 0.92) 0%, rgba(14, 16, 22, 0.97) 100%)",
    cardBorder: "rgba(210, 180, 128, 0.20)",
    textPrimary: "#F8F7F4",
    textMuted: "#A2A7B5",
    buttonGradient:
      "linear-gradient(135deg, #E7CFA2 0%, #C8A566 55%, #A17F40 100%)",
    buttonText: "#101116",
    badgeText: "★ Collection",
    heroTitleFr: "Le style qui",
    heroAccentFr: "vous distingue",
    heroTitleAr: "الأناقة التي",
    heroAccentAr: "تميّز حضورك",
    categoryHeadingFr: "Explorez le dressing",
    categoryHeadingAr: "تصفح تشكيلة الأزياء",
    spotlightTitleFr: "Haute Couture",
    spotlightSubFr: "Coupes modernes & tissus nobles",
    spotlightTitleAr: "أزياء راقية",
    spotlightSubAr: "قصّات عصرية وأقمشة فاخرة",
    defaultCategories: [
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "sparkles" },
      { fr: "Robes & Ensembles", ar: "فساتين وأطقم", icon: "crown" },
      { fr: "Abayas & Chic", ar: "عبايات", icon: "gem" },
      { fr: "Sacs & Chaussures", ar: "حقائب وأحذية", icon: "shopping" },
      { fr: "Promotions", ar: "تخفيضات", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(210, 180, 128, 0.5) 0%, transparent 55%), linear-gradient(135deg, #0B0D13 0%, #202433 58%, #B89455 100%)",
  },
  {
    id: "bijoux_horlogerie",
    nameFr: "Saphir Minuit & Or Platine",
    nameAr: "ياقوت ليلي وذهب بلاتيني",
    sectorFr: "Bijoux & Montres",
    sectorAr: "مجوهرات وساعات",
    mode: "dark",
    pattern: "diagonal",
    defaultAccent: "#E5BE62",
    pageBg:
      "radial-gradient(ellipse 68% 45% at 22% 8%, rgba(229, 190, 98, 0.12) 0%, transparent 58%), radial-gradient(ellipse 64% 48% at 82% 32%, rgba(56, 102, 196, 0.15) 0%, transparent 64%), linear-gradient(180deg, #050814 0%, #0B1226 52%, #050811 100%)",
    heroBg:
      "radial-gradient(ellipse 56% 70% at 75% 44%, rgba(229, 190, 98, 0.22) 0%, rgba(56, 102, 196, 0.12) 48%, transparent 76%), linear-gradient(135deg, #060B19 0%, #101B38 52%, #060A15 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(17, 26, 50, 0.90) 0%, rgba(9, 14, 29, 0.97) 100%)",
    cardBorder: "rgba(229, 190, 98, 0.22)",
    textPrimary: "#F9FAFC",
    textMuted: "#9BA9C7",
    buttonGradient:
      "linear-gradient(135deg, #F4D78B 0%, #DBA941 55%, #B1821E 100%)",
    buttonText: "#090D1A",
    badgeText: "★ Édition Or",
    heroTitleFr: "L'éclat d'un",
    heroAccentFr: "bijou d'exception",
    heroTitleAr: "بريق المجوهرات",
    heroAccentAr: "وساعات الفخامة",
    categoryHeadingFr: "Joaillerie & Montres",
    categoryHeadingAr: "المجوهرات والساعات",
    spotlightTitleFr: "Haute Horlogerie",
    spotlightSubFr: "Précision, finesse et élégance intemporelle",
    spotlightTitleAr: "فخامة خالدة",
    spotlightSubAr: "دقة في التصميم وأناقة لا تنتهي",
    defaultCategories: [
      { fr: "Montres", ar: "ساعات", icon: "crown" },
      { fr: "Colliers", ar: "قلادات", icon: "gem" },
      { fr: "Bagues & Bracelets", ar: "خواتم وأساور", icon: "sparkles" },
      { fr: "Parures", ar: "أطقم كاملة", icon: "heart" },
      { fr: "Idées Cadeaux", ar: "هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(244, 215, 139, 0.55) 0%, transparent 55%), linear-gradient(135deg, #060B19 0%, #14234A 58%, #CFA03B 100%)",
  },
  {
    id: "artisanat_medina",
    nameFr: "Travertin & Bois d'Olivier",
    nameAr: "ترافرتين وخشب الزيتون",
    sectorFr: "Artisanat & Déco",
    sectorAr: "صناعات تقليدية وديكور",
    mode: "light",
    pattern: "silk",
    defaultAccent: "#B3682B",
    pageBg:
      "radial-gradient(ellipse 72% 46% at 18% 0%, rgba(214, 158, 96, 0.22) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 85% 28%, rgba(196, 138, 86, 0.16) 0%, transparent 65%), linear-gradient(180deg, #FCF9F4 0%, #F6EFE3 52%, #EFE5D5 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 78% 42%, rgba(204, 134, 68, 0.24) 0%, rgba(234, 206, 170, 0.20) 48%, transparent 74%), linear-gradient(135deg, #FAF5EC 0%, #F1E5D3 52%, #E8D7BF 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 253, 249, 0.96) 0%, rgba(252, 248, 242, 0.98) 100%)",
    cardBorder: "rgba(179, 104, 43, 0.18)",
    textPrimary: "#21170E",
    textMuted: "#756352",
    buttonGradient:
      "linear-gradient(135deg, #CA7B38 0%, #AF6123 55%, #8D4A15 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Fait Main",
    heroTitleFr: "L'authenticité du",
    heroAccentFr: "savoir-faire tunisien",
    heroTitleAr: "أصالة الحرف",
    heroAccentAr: "والإبداع التونسي",
    categoryHeadingFr: "Créations artisanales",
    categoryHeadingAr: "إبداعات يدوية أصيلة",
    spotlightTitleFr: "Fait Main en Tunisie",
    spotlightSubFr: "Bois d'olivier, céramique et tissage authentique",
    spotlightTitleAr: "صنع يدوي في تونس",
    spotlightSubAr: "خشب الزيتون، الخزف والنسيج التقليدي",
    defaultCategories: [
      { fr: "Décoration", ar: "ديكور", icon: "sparkles" },
      { fr: "Bois d'Olivier", ar: "خشب الزيتون", icon: "crown" },
      { fr: "Céramique", ar: "خزف وفخار", icon: "gem" },
      { fr: "Tapis & Tissage", ar: "مرقوم ونسيج", icon: "flame" },
      { fr: "Paniers", ar: "سلال", icon: "shopping" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(202, 123, 56, 0.45) 0%, transparent 55%), linear-gradient(135deg, #FAF5EC 0%, #E7D5BC 55%, #B3682B 100%)",
  },
  {
    id: "hightech_gaming",
    nameFr: "Titane Carbone & Aurore Cobalt",
    nameAr: "تيتانيوم كربون وكوبالت",
    sectorFr: "High-Tech & Gaming",
    sectorAr: "إلكترونيات وهواتف",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#38BDF8",
    pageBg:
      "radial-gradient(ellipse 72% 45% at 82% 8%, rgba(56, 189, 248, 0.14) 0%, transparent 58%), radial-gradient(ellipse 62% 48% at 14% 52%, rgba(99, 102, 241, 0.13) 0%, transparent 62%), linear-gradient(180deg, #050811 0%, #0A1020 52%, #050810 100%)",
    heroBg:
      "radial-gradient(ellipse 56% 70% at 74% 44%, rgba(56, 189, 248, 0.24) 0%, rgba(79, 70, 229, 0.14) 46%, transparent 74%), linear-gradient(135deg, #060A16 0%, #0F1933 52%, #060913 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(16, 25, 48, 0.90) 0%, rgba(9, 14, 28, 0.97) 100%)",
    cardBorder: "rgba(56, 189, 248, 0.22)",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    buttonGradient:
      "linear-gradient(135deg, #38BDF8 0%, #2563EB 58%, #4F46E5 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Top Tech",
    heroTitleFr: "La technologie",
    heroAccentFr: "nouvelle génération",
    heroTitleAr: "أحدث التقنيات",
    heroAccentAr: "بين يديك الآن",
    categoryHeadingFr: "Équipements & Tech",
    categoryHeadingAr: "الأجهزة والإكسسوارات",
    spotlightTitleFr: "Performance Pro",
    spotlightSubFr: "Garantie officielle & livraison sécurisée",
    spotlightTitleAr: "أداء فائق",
    spotlightSubAr: "ضمان رسمي وتوصيل سريع وآمن",
    defaultCategories: [
      { fr: "Smartphones", ar: "هواتف ذكية", icon: "sparkles" },
      { fr: "Audio & Écouteurs", ar: "سماعات وصوتيات", icon: "flame" },
      { fr: "Gaming", ar: "ألعاب", icon: "crown" },
      { fr: "Montres Connectées", ar: "ساعات ذكية", icon: "gem" },
      { fr: "Accessoires", ar: "إكسسوارات", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(56, 189, 248, 0.55) 0%, transparent 55%), linear-gradient(135deg, #060A16 0%, #11224A 58%, #2563EB 100%)",
  },
  {
    id: "bio_nature_olive",
    nameFr: "Émeraude Botanique & Sauge",
    nameAr: "زمردي نباتي وطبيعة",
    sectorFr: "Bio, Santé & Terroir",
    sectorAr: "منتجات طبيعية وعضوية",
    mode: "dark",
    pattern: "silk",
    defaultAccent: "#34D399",
    pageBg:
      "radial-gradient(ellipse 70% 45% at 20% 8%, rgba(52, 211, 153, 0.13) 0%, transparent 60%), radial-gradient(ellipse 60% 45% at 84% 40%, rgba(16, 185, 129, 0.10) 0%, transparent 64%), linear-gradient(180deg, #05100C 0%, #091C15 52%, #050E0A 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 74% 44%, rgba(52, 211, 153, 0.22) 0%, rgba(6, 95, 70, 0.12) 48%, transparent 74%), linear-gradient(135deg, #06130E 0%, #0E291F 52%, #06110D 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(14, 36, 28, 0.90) 0%, rgba(8, 21, 16, 0.97) 100%)",
    cardBorder: "rgba(52, 211, 153, 0.22)",
    textPrimary: "#F2FBF7",
    textMuted: "#95B8AA",
    buttonGradient:
      "linear-gradient(135deg, #4ADE80 0%, #10B981 55%, #059669 100%)",
    buttonText: "#04130D",
    badgeText: "★ 100% Naturel",
    heroTitleFr: "Les bienfaits de",
    heroAccentFr: "la nature pure",
    heroTitleAr: "خيرات الطبيعة",
    heroAccentAr: "النقية والصحية",
    categoryHeadingFr: "Sélection Bio & Nature",
    categoryHeadingAr: "منتجات طبيعية مختارة",
    spotlightTitleFr: "100% Pur & Bio",
    spotlightSubFr: "Ingrédients naturels sélectionnés avec soin",
    spotlightTitleAr: "طبيعي وعضوي 100%",
    spotlightSubAr: "مكونات طبيعية مختارة بعناية فائقة",
    defaultCategories: [
      { fr: "Huiles & Essences", ar: "زيوت طبيعية", icon: "sparkles" },
      { fr: "Miel & Terroir", ar: "عسل ومنتجات", icon: "crown" },
      { fr: "Soins Naturels", ar: "عناية طبيعية", icon: "heart" },
      { fr: "Compléments", ar: "مكملات غذائية", icon: "gem" },
      { fr: "Coffrets Bio", ar: "باقات صحية", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(52, 211, 153, 0.5) 0%, transparent 55%), linear-gradient(135deg, #06130E 0%, #11382A 58%, #10B981 100%)",
  },
  {
    id: "patisserie_gourmet",
    nameFr: "Cacao Velours & Or Ambré",
    nameAr: "كاكاو مخملي وعنبر ذهبي",
    sectorFr: "Pâtisserie, Café & Gourmet",
    sectorAr: "حلويات، قهوة ومذاقات",
    mode: "dark",
    pattern: "diagonal",
    defaultAccent: "#F5A623",
    pageBg:
      "radial-gradient(ellipse 72% 45% at 78% 8%, rgba(245, 166, 35, 0.14) 0%, transparent 58%), radial-gradient(ellipse 60% 44% at 16% 52%, rgba(180, 83, 9, 0.11) 0%, transparent 62%), linear-gradient(180deg, #0E0806 0%, #1A0F0B 52%, #0D0705 100%)",
    heroBg:
      "radial-gradient(ellipse 56% 70% at 74% 44%, rgba(245, 166, 35, 0.24) 0%, rgba(180, 83, 9, 0.10) 48%, transparent 74%), linear-gradient(135deg, #130A07 0%, #27150E 52%, #110906 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(38, 22, 16, 0.92) 0%, rgba(21, 12, 8, 0.97) 100%)",
    cardBorder: "rgba(245, 166, 35, 0.23)",
    textPrimary: "#FFF9F5",
    textMuted: "#C2A697",
    buttonGradient:
      "linear-gradient(135deg, #FCD34D 0%, #E69516 58%, #B45309 100%)",
    buttonText: "#1A0D06",
    badgeText: "★ Gourmand",
    heroTitleFr: "Le plaisir d'une",
    heroAccentFr: "saveur d'exception",
    heroTitleAr: "متعة المذاق",
    heroAccentAr: "الأصيل والفاخر",
    categoryHeadingFr: "Nos délices & coffrets",
    categoryHeadingAr: "أشهى الحلويات والعلب",
    spotlightTitleFr: "Haute Gourmandise",
    spotlightSubFr: "Préparé frais chaque jour avec passion",
    spotlightTitleAr: "مذاق لا يُقاوم",
    spotlightSubAr: "محضّر طازجاً كل يوم بأجود المكونات",
    defaultCategories: [
      { fr: "Coffrets Prestige", ar: "علب فاخرة", icon: "crown" },
      { fr: "Pâtisserie Tradition", ar: "حلويات تقليدية", icon: "sparkles" },
      { fr: "Chocolats & Fruits Secs", ar: "شوكولاتة وفواكه جافة", icon: "gem" },
      { fr: "Cafés & Thés", ar: "قهوة وشاي", icon: "flame" },
      { fr: "Événements", ar: "مناسبات", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(245, 166, 35, 0.5) 0%, transparent 55%), linear-gradient(135deg, #130A07 0%, #361E14 58%, #D97706 100%)",
  },
  {
    id: "streetwear_sneakers",
    nameFr: "Graphite Studio & Flamme",
    nameAr: "غرافيت ستوديو وبرتقالي",
    sectorFr: "Sneakers, Sport & Streetwear",
    sectorAr: "أحذية رياضية وشبابية",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#FB7124",
    pageBg:
      "radial-gradient(ellipse 70% 45% at 82% 10%, rgba(251, 113, 36, 0.14) 0%, transparent 58%), radial-gradient(ellipse 60% 45% at 15% 55%, rgba(255, 255, 255, 0.04) 0%, transparent 62%), linear-gradient(180deg, #08080A 0%, #111116 52%, #08080B 100%)",
    heroBg:
      "radial-gradient(ellipse 56% 70% at 74% 44%, rgba(251, 113, 36, 0.24) 0%, rgba(234, 88, 12, 0.08) 48%, transparent 74%), linear-gradient(135deg, #0B0B0E 0%, #1B1B22 52%, #0A0A0D 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(26, 26, 33, 0.92) 0%, rgba(14, 14, 18, 0.97) 100%)",
    cardBorder: "rgba(251, 113, 36, 0.23)",
    textPrimary: "#FAFAFA",
    textMuted: "#A1A1AA",
    buttonGradient:
      "linear-gradient(135deg, #FB923C 0%, #EA580C 60%, #C2410C 100%)",
    buttonText: "#FFFFFF",
    badgeText: "🔥 Drop Exclusif",
    heroTitleFr: "Affirmez votre",
    heroAccentFr: "style urbain",
    heroTitleAr: "أطلق أسلوبك",
    heroAccentAr: "الرياضي العصري",
    categoryHeadingFr: "Drops & Collections",
    categoryHeadingAr: "أحدث الإصدارات الرياضية",
    spotlightTitleFr: "Édition Limitée",
    spotlightSubFr: "Les modèles les plus recherchés du moment",
    spotlightTitleAr: "إصدار محدود",
    spotlightSubAr: "أقوى الموديلات الشبابية الأكثر طلباً",
    defaultCategories: [
      { fr: "Sneakers", ar: "سنيكرز", icon: "flame" },
      { fr: "Hoodies & Tees", ar: "هوديز وقمصان", icon: "sparkles" },
      { fr: "Ensembles Sport", ar: "أطقم رياضية", icon: "crown" },
      { fr: "Casquettes & Sacs", ar: "قبعات وحقائب", icon: "shopping" },
      { fr: "Promos", ar: "عروض", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(251, 113, 36, 0.55) 0%, transparent 55%), linear-gradient(135deg, #0B0B0E 0%, #24242B 58%, #EA580C 100%)",
  },
  {
    id: "maison_mobilier_clair",
    nameFr: "Albâtre & Bronze Architectural",
    nameAr: "مرمر أبيض وبرونز راقٍ",
    sectorFr: "Maison, Mobilier & Linge",
    sectorAr: "أثاث ومفروشات منزلية",
    mode: "light",
    pattern: "atelier",
    defaultAccent: "#8F6238",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(196, 168, 130, 0.22) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 88% 30%, rgba(215, 198, 174, 0.25) 0%, transparent 65%), linear-gradient(180deg, #FDFBF8 0%, #F7F2EA 52%, #EFE8DC 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 76% 42%, rgba(180, 138, 94, 0.22) 0%, rgba(235, 224, 206, 0.25) 48%, transparent 74%), linear-gradient(135deg, #FAF7F1 0%, #EFE8DC 52%, #E6DAC8 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(252, 250, 246, 0.98) 100%)",
    cardBorder: "rgba(143, 98, 56, 0.17)",
    textPrimary: "#1D1712",
    textMuted: "#736658",
    buttonGradient:
      "linear-gradient(135deg, #AA7A4C 0%, #895B30 55%, #6B4420 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Design",
    heroTitleFr: "L'harmonie dans",
    heroAccentFr: "votre intérieur",
    heroTitleAr: "أناقة ودفء",
    heroAccentAr: "في كل ركن بمنزلك",
    categoryHeadingFr: "Univers de la maison",
    categoryHeadingAr: "عالم المنزل والديكور",
    spotlightTitleFr: "Intérieur Chic",
    spotlightSubFr: "Matières nobles et lignes intemporelles",
    spotlightTitleAr: "ديكور راقٍ",
    spotlightSubAr: "خامات فاخرة وتصاميم مريحة وعصرية",
    defaultCategories: [
      { fr: "Salon & Déco", ar: "صالون وديكور", icon: "sparkles" },
      { fr: "Linge de Maison", ar: "مفروشات", icon: "heart" },
      { fr: "Arts de la Table", ar: "أواني المائدة", icon: "crown" },
      { fr: "Luminaires", ar: "إضاءة", icon: "flame" },
      { fr: "Cadeaux Maison", ar: "هدايا للمنزل", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(170, 122, 76, 0.4) 0%, transparent 55%), linear-gradient(135deg, #FAF7F1 0%, #E1D5C3 55%, #8F6238 100%)",
  },
  {
    id: "enfants_jouets_pastel",
    nameFr: "Cachemire Crème & Corail Doux",
    nameAr: "كشمير كريمي ومرجاني ناعم",
    sectorFr: "Bébé, Enfants & Cadeaux",
    sectorAr: "ملابس وألعاب الأطفال",
    mode: "light",
    pattern: "silk",
    defaultAccent: "#D6335C",
    pageBg:
      "radial-gradient(ellipse 72% 45% at 18% 0%, rgba(251, 207, 232, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 86% 24%, rgba(254, 215, 170, 0.28) 0%, transparent 64%), linear-gradient(180deg, #FFFDFD 0%, #FFF6F8 52%, #FCEEF2 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 78% 42%, rgba(244, 114, 182, 0.22) 0%, rgba(254, 215, 170, 0.18) 48%, transparent 74%), linear-gradient(135deg, #FFF9FA 0%, #FCEBF0 52%, #F9DCE5 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 251, 252, 0.98) 100%)",
    cardBorder: "rgba(214, 51, 92, 0.15)",
    textPrimary: "#231219",
    textMuted: "#7E626E",
    buttonGradient:
      "linear-gradient(135deg, #F43F6E 0%, #D62B57 55%, #B41E46 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Tendresse",
    heroTitleFr: "Le meilleur pour",
    heroAccentFr: "vos petits trésors",
    heroTitleAr: "الأجمل دائماً",
    heroAccentAr: "لأطفالكم الصغار",
    categoryHeadingFr: "Univers Bébé & Enfant",
    categoryHeadingAr: "عالم الطفل والرضيع",
    spotlightTitleFr: "Douceur & Qualité",
    spotlightSubFr: "Confort, sécurité et joie au quotidien",
    spotlightTitleAr: "نعومة وجودة",
    spotlightSubAr: "راحة وأمان وفرحة لأطفالكم كل يوم",
    defaultCategories: [
      { fr: "Bébé (0-2 ans)", ar: "رضّع", icon: "heart" },
      { fr: "Filles", ar: "بنات", icon: "sparkles" },
      { fr: "Garçons", ar: "أولاد", icon: "crown" },
      { fr: "Jouets & Éveil", ar: "ألعاب", icon: "gem" },
      { fr: "Coffrets Naissance", ar: "هدايا المواليد", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(244, 63, 110, 0.35) 0%, transparent 55%), linear-gradient(135deg, #FFF9FA 0%, #FBCFE8 55%, #D6335C 100%)",
  },
  {
    id: "minimal_porcelaine",
    nameFr: "Porcelaine Pure & Indigo Royal",
    nameAr: "بورسلين نقي وبنفسجي ملكي",
    sectorFr: "Multi-Univers Moderne",
    sectorAr: "متجر عصري شامل",
    mode: "light",
    pattern: "atelier",
    defaultAccent: "#4F35E8",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(124, 92, 255, 0.14) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 88% 24%, rgba(56, 189, 248, 0.11) 0%, transparent 64%), linear-gradient(180deg, #FCFDFE 0%, #F5F7FC 52%, #EDF0F8 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 76% 42%, rgba(99, 102, 241, 0.18) 0%, rgba(168, 85, 247, 0.10) 48%, transparent 74%), linear-gradient(135deg, #F8F9FF 0%, #EEF0FC 52%, #E5E8FA 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(250, 251, 255, 0.99) 100%)",
    cardBorder: "rgba(79, 53, 232, 0.14)",
    textPrimary: "#0C1022",
    textMuted: "#5B647A",
    buttonGradient:
      "linear-gradient(135deg, #6B4CFF 0%, #5234EE 55%, #3B1EC9 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Sélection",
    heroTitleFr: "Une collection",
    heroAccentFr: "pensée pour vous",
    heroTitleAr: "تشكيلة حصرية",
    heroAccentAr: "مصممة خصيصاً لك",
    categoryHeadingFr: "Explorez nos catégories",
    categoryHeadingAr: "تصفح جميع التصنيفات",
    spotlightTitleFr: "Qualité Garantie",
    spotlightSubFr: "Livraison rapide et paiement à la réception",
    spotlightTitleAr: "جودة مضمونة",
    spotlightSubAr: "توصيل سريع ودفع نقداً عند الاستلام",
    defaultCategories: [
      { fr: "Nouveautés", ar: "الجديد", icon: "sparkles" },
      { fr: "Meilleures Ventes", ar: "الأكثر مبيعاً", icon: "crown" },
      { fr: "Sélection Pro", ar: "مختارات", icon: "gem" },
      { fr: "Idées Cadeaux", ar: "هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(107, 76, 255, 0.45) 0%, transparent 55%), linear-gradient(135deg, #F8F9FF 0%, #D8D4FE 55%, #4F35E8 100%)",
  },
  {
    id: "marbre_blanc_or",
    nameFr: "Marbre de Carrare & Or Fin",
    nameAr: "رخام كرارا وذهب ناعم",
    sectorFr: "Luxe & Galerie Chic",
    sectorAr: "معرض فاخر وأنيق",
    mode: "light",
    pattern: "marble",
    defaultAccent: "#B88A3B",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(212, 175, 55, 0.14) 0%, transparent 62%), radial-gradient(ellipse 68% 45% at 88% 28%, rgba(226, 222, 214, 0.42) 0%, transparent 66%), linear-gradient(180deg, #FFFFFF 0%, #F9F8F5 50%, #F1EFE9 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 76% 42%, rgba(212, 175, 55, 0.18) 0%, rgba(235, 229, 218, 0.35) 50%, transparent 76%), linear-gradient(135deg, #FFFFFF 0%, #F7F4EE 54%, #ECE6DA 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(252, 251, 249, 0.99) 100%)",
    cardBorder: "rgba(184, 138, 59, 0.20)",
    textPrimary: "#151412",
    textMuted: "#6B6760",
    buttonGradient:
      "linear-gradient(135deg, #D5AA54 0%, #B88A3B 55%, #8F6722 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Prestige",
    heroTitleFr: "La pureté du",
    heroAccentFr: "luxe intemporel",
    heroTitleAr: "نقاء الفخامة",
    heroAccentAr: "والذوق الرفيع",
    categoryHeadingFr: "Collections signature",
    categoryHeadingAr: "تشكيلات حصرية",
    spotlightTitleFr: "Maison de Prestige",
    spotlightSubFr: "Finition d'exception et service sur mesure",
    spotlightTitleAr: "دار الفخامة",
    spotlightSubAr: "تفاصيل راقية وخدمة ممتازة",
    defaultCategories: [
      { fr: "Signature", ar: "حصري", icon: "crown" },
      { fr: "Nouveautés", ar: "جديد", icon: "sparkles" },
      { fr: "Éditions Or", ar: "إصدار ذهبي", icon: "gem" },
      { fr: "Coffrets", ar: "علب فاخرة", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(213, 170, 84, 0.45) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #ECE6DA 58%, #B88A3B 100%)",
  },
  {
    id: "bordeaux_velours_royal",
    nameFr: "Bordeaux Velours & Or Impérial",
    nameAr: "عنابي مخملي وذهب ملكي",
    sectorFr: "Soirée, Parfums & Mode",
    sectorAr: "سهرات، عطور وأزياء",
    mode: "dark",
    pattern: "aurora",
    defaultAccent: "#E0B96B",
    pageBg:
      "radial-gradient(ellipse 74% 46% at 18% 6%, rgba(164, 28, 62, 0.28) 0%, transparent 62%), radial-gradient(ellipse 64% 45% at 86% 32%, rgba(224, 185, 107, 0.14) 0%, transparent 64%), linear-gradient(180deg, #130509 0%, #1F0910 50%, #100408 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 75% 42%, rgba(224, 185, 107, 0.22) 0%, rgba(153, 27, 58, 0.28) 46%, transparent 76%), linear-gradient(135deg, #18060B 0%, #2C0C17 52%, #140509 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(42, 13, 23, 0.90) 0%, rgba(22, 7, 12, 0.97) 100%)",
    cardBorder: "rgba(224, 185, 107, 0.24)",
    textPrimary: "#FDF7F2",
    textMuted: "#C7A6AE",
    buttonGradient:
      "linear-gradient(135deg, #F0D28B 0%, #D4A64A 55%, #A67B26 100%)",
    buttonText: "#1A070C",
    badgeText: "★ Royal",
    heroTitleFr: "L'allure d'une",
    heroAccentFr: "soirée d'exception",
    heroTitleAr: "فخامة ملكية",
    heroAccentAr: "لإطلالة استثنائية",
    categoryHeadingFr: "Sélection Royale",
    categoryHeadingAr: "تشكيلة ملكية",
    spotlightTitleFr: "Édition Velours",
    spotlightSubFr: "Pièces rares sélectionnées pour vous sublimer",
    spotlightTitleAr: "إصدار المخمل",
    spotlightSubAr: "قطع فاخرة ومختارة بعناية",
    defaultCategories: [
      { fr: "Soirée", ar: "سهرات", icon: "crown" },
      { fr: "Parfums Intenses", ar: "عطور فاخرة", icon: "flame" },
      { fr: "Accessoires Or", ar: "إكسسوارات", icon: "gem" },
      { fr: "Coffrets VIP", ar: "علب فاخرة", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(240, 210, 139, 0.5) 0%, transparent 55%), linear-gradient(135deg, #18060B 0%, #4A1124 58%, #C6973E 100%)",
  },
  {
    id: "bleu_mediterranee_sidibou",
    nameFr: "Azur Sidi Bou & Chaux Blanche",
    nameAr: "أزرق سيدي بوسعيد وأبيض",
    sectorFr: "Resort, Été & Méditerranée",
    sectorAr: "صيف، بحر وأناقة تونسية",
    mode: "light",
    pattern: "aurora",
    defaultAccent: "#0369A1",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(14, 165, 233, 0.16) 0%, transparent 62%), radial-gradient(ellipse 65% 42% at 88% 24%, rgba(56, 189, 248, 0.14) 0%, transparent 64%), linear-gradient(180deg, #FCFEFF 0%, #F2F9FD 52%, #E8F3FA 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 76% 42%, rgba(2, 132, 199, 0.18) 0%, rgba(186, 230, 253, 0.35) 50%, transparent 76%), linear-gradient(135deg, #FFFFFF 0%, #EDF7FC 54%, #DFEFF9 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(249, 252, 255, 0.99) 100%)",
    cardBorder: "rgba(3, 105, 161, 0.16)",
    textPrimary: "#0A1E2E",
    textMuted: "#536E82",
    buttonGradient:
      "linear-gradient(135deg, #0EA5E9 0%, #0284C7 55%, #0369A1 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Été Chic",
    heroTitleFr: "La fraîcheur",
    heroAccentFr: "méditerranéenne",
    heroTitleAr: "إشراقة الصيف",
    heroAccentAr: "بسحر المتوسط",
    categoryHeadingFr: "Escapade & Soleil",
    categoryHeadingAr: "تشكيلة الصيف",
    spotlightTitleFr: "Esprit Sidi Bou",
    spotlightSubFr: "Couleurs lumineuses, matières légères et élégance",
    spotlightTitleAr: "روح سيدي بوسعيد",
    spotlightSubAr: "تصاميم منعشة وألوان صيفية راقية",
    defaultCategories: [
      { fr: "Collection Été", ar: "تشكيلة الصيف", icon: "sparkles" },
      { fr: "Lin & Coton", ar: "كتان وقطن", icon: "shirt" },
      { fr: "Lunettes & Sacs", ar: "نظارات وحقائب", icon: "shopping" },
      { fr: "Idées Cadeaux", ar: "هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(14, 165, 233, 0.45) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #BAE6FD 56%, #0369A1 100%)",
  },
  {
    id: "noir_platine_minimal",
    nameFr: "Noir Nuit & Argent Platine",
    nameAr: "أسود ليلي وفضي بلاتيني",
    sectorFr: "Minimaliste, Optique & Luxe",
    sectorAr: "فخامة مينيمال ونظارات",
    mode: "dark",
    pattern: "marble",
    defaultAccent: "#E2E8F0",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 80% 6%, rgba(226, 232, 240, 0.11) 0%, transparent 60%), radial-gradient(ellipse 60% 45% at 18% 55%, rgba(148, 163, 184, 0.08) 0%, transparent 64%), linear-gradient(180deg, #050507 0%, #0D0E12 52%, #050507 100%)",
    heroBg:
      "radial-gradient(ellipse 56% 70% at 74% 44%, rgba(226, 232, 240, 0.17) 0%, rgba(148, 163, 184, 0.07) 48%, transparent 74%), linear-gradient(135deg, #070709 0%, #14161D 52%, #060608 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(22, 24, 30, 0.92) 0%, rgba(11, 12, 16, 0.98) 100%)",
    cardBorder: "rgba(226, 232, 240, 0.18)",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    buttonGradient:
      "linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 58%, #CBD5E1 100%)",
    buttonText: "#09090B",
    badgeText: "★ Studio",
    heroTitleFr: "Le minimalisme",
    heroAccentFr: "à l'état pur",
    heroTitleAr: "أناقة البساطة",
    heroAccentAr: "والفخامة العصرية",
    categoryHeadingFr: "Essentiels du Studio",
    categoryHeadingAr: "أساسيات الأناقة",
    spotlightTitleFr: "Design Monochrome",
    spotlightSubFr: "Lignes épurées, finitions irréprochables",
    spotlightTitleAr: "تصميم عصري نقي",
    spotlightSubAr: "خطوط أنيقة وجودة عالية",
    defaultCategories: [
      { fr: "Essentiels", ar: "أساسيات", icon: "sparkles" },
      { fr: "Optique & Montres", ar: "نظارات وساعات", icon: "watch" },
      { fr: "Cuir & Sacs", ar: "جلد وحقائب", icon: "shopping" },
      { fr: "Édition Noire", ar: "إصدار أسود", icon: "gem" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(255, 255, 255, 0.5) 0%, transparent 55%), linear-gradient(135deg, #050507 0%, #1F232E 58%, #94A3B8 100%)",
  },
  {
    id: "sable_sahara_dune",
    nameFr: "Dune de Sable & Cuivre Doux",
    nameAr: "رمال ناعمة ونحاس دافئ",
    sectorFr: "Lin, Mode Nature & Wellness",
    sectorAr: "ملابس كتان، طبيعة وراحة",
    mode: "light",
    pattern: "silk",
    defaultAccent: "#A85D3B",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 16% 0%, rgba(217, 169, 130, 0.24) 0%, transparent 62%), radial-gradient(ellipse 68% 44% at 86% 28%, rgba(232, 198, 164, 0.28) 0%, transparent 65%), linear-gradient(180deg, #FDFBF7 0%, #F7EFE5 52%, #EFE2D2 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 70% at 76% 42%, rgba(198, 130, 92, 0.22) 0%, rgba(236, 210, 182, 0.30) 48%, transparent 74%), linear-gradient(135deg, #FCF8F2 0%, #F2E4D4 54%, #E8D3BD 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.97) 0%, rgba(252, 247, 240, 0.99) 100%)",
    cardBorder: "rgba(168, 93, 59, 0.17)",
    textPrimary: "#261810",
    textMuted: "#7C6455",
    buttonGradient:
      "linear-gradient(135deg, #C2734E 0%, #A85D3B 55%, #864528 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Naturel",
    heroTitleFr: "Douceur et",
    heroAccentFr: "matières nobles",
    heroTitleAr: "دفء وأناقة",
    heroAccentAr: "بخامات طبيعية",
    categoryHeadingFr: "Collections Nature",
    categoryHeadingAr: "تشكيلات طبيعية",
    spotlightTitleFr: "Esprit Bohème Chic",
    spotlightSubFr: "Teintes chaudes et élégance décontractée",
    spotlightTitleAr: "لمسة دافئة وراقية",
    spotlightSubAr: "ألوان طبيعية وتصاميم مريحة",
    defaultCategories: [
      { fr: "Ensembles Lin", ar: "أطقم كتان", icon: "shirt" },
      { fr: "Sacs & Osier", ar: "حقائب وسلال", icon: "shopping" },
      { fr: "Bien-être", ar: "عناية وراحة", icon: "leaf" },
      { fr: "Cadeaux", ar: "هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(194, 115, 78, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FCF8F2 0%, #E7D2BC 56%, #A85D3B 100%)",
  },
  {
    id: "lavande_soie_paris",
    nameFr: "Brume Lavande & Perle Dorée",
    nameAr: "لافندر ناعم ولؤلؤ ذهبي",
    sectorFr: "Bougies, Bien-être & Cadeaux",
    sectorAr: "شموع، هدايا وعناية",
    mode: "light",
    pattern: "aurora",
    defaultAccent: "#7C3AED",
    pageBg:
      "radial-gradient(ellipse 74% 45% at 15% 0%, rgba(196, 181, 253, 0.34) 0%, transparent 62%), radial-gradient(ellipse 66% 44% at 88% 26%, rgba(245, 208, 254, 0.28) 0%, transparent 64%), linear-gradient(180deg, #FEFDFF 0%, #F7F4FE 52%, #EFE9FC 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 76% 42%, rgba(167, 139, 250, 0.26) 0%, rgba(240, 171, 252, 0.16) 48%, transparent 74%), linear-gradient(135deg, #FCF9FF 0%, #F2ECFE 54%, #E8DDFD 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(252, 250, 255, 0.99) 100%)",
    cardBorder: "rgba(124, 58, 237, 0.16)",
    textPrimary: "#1D1333",
    textMuted: "#6B5E85",
    buttonGradient:
      "linear-gradient(135deg, #9353F8 0%, #7C3AED 55%, #5B21B6 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Coup de cœur",
    heroTitleFr: "Un instant de",
    heroAccentFr: "pure sérénité",
    heroTitleAr: "لحظة من الهدوء",
    heroAccentAr: "والأناقة الناعمة",
    categoryHeadingFr: "Idées & Douceurs",
    categoryHeadingAr: "تشكيلة الهدايا والعناية",
    spotlightTitleFr: "Cadeaux d'Exception",
    spotlightSubFr: "Coffrets parfumés et attentions raffinées",
    spotlightTitleAr: "هدايا راقية",
    spotlightSubAr: "علب فاخرة وتغليف أنيق لكل مناسبة",
    defaultCategories: [
      { fr: "Bougies & Senteurs", ar: "شموع ومعطرات", icon: "flame" },
      { fr: "Coffrets Cadeaux", ar: "علب هدايا", icon: "gift" },
      { fr: "Soins Doux", ar: "عناية ناعمة", icon: "heart" },
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "sparkles" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(147, 83, 248, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FCF9FF 0%, #DDD6FE 56%, #7C3AED 100%)",
  },

  /* ============================================================================
   * 10 NOUVEAUX BACKGROUNDS INSPIRÉS ECOMM.DESIGN (100% SANS PHOTO DE PERSONNE)
   * Palettes Quiet Luxury, Apothicaire, Travertin, Lin Brut, Titane & Matcha
   * ============================================================================ */
  {
    id: "byredo_smoke_ivory",
    nameFr: "Albâtre & Encens Fumé",
    nameAr: "مرمر أبيض وبخور مدخّن",
    sectorFr: "Parfumerie & Oud",
    sectorAr: "عطور وعود فاخر",
    categoryGroup: "parfum",
    inspirationTag: "Quiet Luxury",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#8B6F4E",
    pageBg:
      "radial-gradient(ellipse 75% 42% at 15% 0%, rgba(196, 178, 154, 0.28) 0%, transparent 62%), radial-gradient(ellipse 65% 48% at 86% 24%, rgba(139, 111, 78, 0.14) 0%, transparent 65%), linear-gradient(180deg, #FAF8F4 0%, #F2EFE9 52%, #EAE5DC 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(180, 158, 128, 0.24) 0%, transparent 72%), linear-gradient(135deg, #FBF9F5 0%, #F0ECE3 56%, #E5DFD3 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(248, 245, 239, 0.99) 100%)",
    cardBorder: "rgba(139, 111, 78, 0.18)",
    textPrimary: "#181512",
    textMuted: "#6B6359",
    buttonGradient:
      "linear-gradient(135deg, #241F1A 0%, #14110E 55%, #090806 100%)",
    buttonText: "#FAF7F2",
    badgeText: "✦ Niche",
    heroTitleFr: "Notes pures,",
    heroAccentFr: "sillage signature",
    heroTitleAr: "عطور نقية،",
    heroAccentAr: "توقيع فاخر يدوم",
    categoryHeadingFr: "Explorer les fragrances",
    categoryHeadingAr: "تصفّح النوتات العطرية",
    spotlightTitleFr: "Maison de Parfumerie",
    spotlightSubFr: "Extraits concentrés dans un écrin minimaliste",
    spotlightTitleAr: "دار عطور فاخرة",
    spotlightSubAr: "خلاصات مركّزة بتصميم نقي وراقي",
    defaultCategories: [
      { fr: "Extraits & Niche", ar: "عطور نيش", icon: "sparkles" },
      { fr: "Bois & Ambre", ar: "عود وعنبر", icon: "flame" },
      { fr: "Brumes Maison", ar: "معطرات منزل", icon: "star" },
      { fr: "Coffrets", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(139, 111, 78, 0.34) 0%, transparent 55%), linear-gradient(135deg, #FAF8F4 0%, #E7E0D3 58%, #241F1A 100%)",
  },
  {
    id: "oud_ambre_nuit",
    nameFr: "Ambre Fumé & Noyer Noir",
    nameAr: "عنبر مدخّن وخشب داكن",
    sectorFr: "Parfumerie & Oud",
    sectorAr: "عطور وعود فاخر",
    categoryGroup: "parfum",
    inspirationTag: "Apothicaire Dark",
    mode: "dark",
    pattern: "silk",
    defaultAccent: "#D99B52",
    pageBg:
      "radial-gradient(ellipse 72% 45% at 18% 0%, rgba(217, 155, 82, 0.16) 0%, transparent 62%), radial-gradient(ellipse 62% 48% at 86% 28%, rgba(146, 86, 36, 0.14) 0%, transparent 64%), linear-gradient(180deg, #0D0907 0%, #17100C 52%, #100B08 100%)",
    heroBg:
      "radial-gradient(ellipse 58% 72% at 75% 42%, rgba(217, 155, 82, 0.25) 0%, rgba(146, 86, 36, 0.10) 46%, transparent 74%), linear-gradient(135deg, #0E0A07 0%, #1D130D 52%, #0F0A07 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(34, 23, 17, 0.92) 0%, rgba(18, 12, 9, 0.96) 100%)",
    cardBorder: "rgba(217, 155, 82, 0.24)",
    textPrimary: "#FBF5EC",
    textMuted: "#C2AE99",
    buttonGradient:
      "linear-gradient(135deg, #EAB671 0%, #D18E3E 55%, #A6671F 100%)",
    buttonText: "#160D06",
    badgeText: "★ Intense",
    heroTitleFr: "Chaleur d'ambre,",
    heroAccentFr: "mystère d'orient",
    heroTitleAr: "دفء العنبر،",
    heroAccentAr: "وسحر الشرق الفاخر",
    categoryHeadingFr: "Nos élixirs rares",
    categoryHeadingAr: "تشكيلة العطور والعود",
    spotlightTitleFr: "Collection Privée",
    spotlightSubFr: "Bois précieux, musc pur et notes ambrées",
    spotlightTitleAr: "مجموعة خاصة",
    spotlightSubAr: "أخشاب ثمينة ومسك صافي بثبات عالٍ",
    defaultCategories: [
      { fr: "Oud & Bois", ar: "عود وخشب", icon: "flame" },
      { fr: "Musc & Huiles", ar: "مسك وزيوت", icon: "droplets" },
      { fr: "Parfums Soirée", ar: "عطور سهرة", icon: "crown" },
      { fr: "Coffrets VIP", ar: "علب VIP", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(217, 155, 82, 0.55) 0%, transparent 55%), linear-gradient(135deg, #0D0907 0%, #26180F 55%, #B8762B 100%)",
  },
  {
    id: "aesop_alabaster_clay",
    nameFr: "Argile Albâtre & Apothicaire",
    nameAr: "طين طبيعي وألباتر نقي",
    sectorFr: "Cosmétiques & Beauté",
    sectorAr: "تجميل وعناية بالبشرة",
    categoryGroup: "beaute",
    inspirationTag: "Apothicaire Chic",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#966446",
    pageBg:
      "radial-gradient(ellipse 76% 45% at 15% 0%, rgba(219, 207, 176, 0.36) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(194, 155, 136, 0.22) 0%, transparent 64%), linear-gradient(180deg, #FBF9F5 0%, #F5F1E9 52%, #EDE7DC 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(194, 155, 136, 0.24) 0%, rgba(219, 207, 176, 0.16) 46%, transparent 74%), linear-gradient(135deg, #FAF8F3 0%, #F2ECE2 54%, #E8DFD2 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(248, 244, 237, 0.98) 100%)",
    cardBorder: "rgba(150, 100, 70, 0.18)",
    textPrimary: "#1B1613",
    textMuted: "#6F6258",
    buttonGradient:
      "linear-gradient(135deg, #A97252 0%, #8C593C 55%, #6A412A 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Soin Pur",
    heroTitleFr: "Rituels de peau",
    heroAccentFr: "botaniques & purs",
    heroTitleAr: "عناية نقية",
    heroAccentAr: "بلمسة طبيعية راقية",
    categoryHeadingFr: "Votre routine beauté",
    categoryHeadingAr: "روتين العناية اليومي",
    spotlightTitleFr: "Formules Apothicaire",
    spotlightSubFr: "Actifs doux, textures sensorielles & résultats visibles",
    spotlightTitleAr: "تركيبات طبيعية فاخرة",
    spotlightSubAr: "مكونات لطيفة لبشرة مشرقة وصحية",
    defaultCategories: [
      { fr: "Sérums & Visage", ar: "سيروم ووجه", icon: "sparkles" },
      { fr: "Corps & Bain", ar: "الجسم والاستحمام", icon: "droplets" },
      { fr: "Soins Cheveux", ar: "عناية بالشعر", icon: "heart" },
      { fr: "Coffrets Routine", ar: "مجموعات عناية", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(150, 100, 70, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FBF9F5 0%, #E7DDD0 56%, #966446 100%)",
  },
  {
    id: "glossier_peony_cloud",
    nameFr: "Nuage Pivoine & Porcelaine",
    nameAr: "سحابة وردية وبورسلان ناعم",
    sectorFr: "Cosmétiques & Beauté",
    sectorAr: "تجميل ومكياج عصري",
    categoryGroup: "beaute",
    inspirationTag: "Clean Beauty",
    mode: "light",
    pattern: "aurora",
    defaultAccent: "#D95D78",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(251, 207, 232, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 24%, rgba(254, 215, 226, 0.30) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #FDF8FA 54%, #FAF0F4 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(244, 165, 188, 0.26) 0%, rgba(253, 226, 234, 0.22) 48%, transparent 74%), linear-gradient(135deg, #FFFDFE 0%, #FCEFF3 55%, #F8E3EB 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(253, 248, 250, 0.99) 100%)",
    cardBorder: "rgba(217, 93, 120, 0.16)",
    textPrimary: "#231219",
    textMuted: "#7E5E6A",
    buttonGradient:
      "linear-gradient(135deg, #EC7590 0%, #D95D78 55%, #B8425C 100%)",
    buttonText: "#FFFFFF",
    badgeText: "♥ Glow",
    heroTitleFr: "Éclat naturel,",
    heroAccentFr: "beauté sans effort",
    heroTitleAr: "إشراقة طبيعية،",
    heroAccentAr: "وجمال ناعم كل يوم",
    categoryHeadingFr: "Les essentiels beauté",
    categoryHeadingAr: "أساسيات الجمال",
    spotlightTitleFr: "Clean Skincare & Gloss",
    spotlightSubFr: "Formules légères pour une peau fraîche et lumineuse",
    spotlightTitleAr: "تألق ناعم ومنعش",
    spotlightSubAr: "منتجات خفيفة ومناسبة لكل أنواع البشرة",
    defaultCategories: [
      { fr: "Skincare Glow", ar: "عناية وإشراقة", icon: "sparkles" },
      { fr: "Lèvres & Teint", ar: "شفاه وبشرة", icon: "heart" },
      { fr: "Brumes Corps", ar: "معطرات جسم", icon: "droplets" },
      { fr: "Mini Kits", ar: "مجموعات صغيرة", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(217, 93, 120, 0.36) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #FBE4EC 58%, #D95D78 100%)",
  },
  {
    id: "kinfolk_linen_stone",
    nameFr: "Lin Brut & Pierre Calcaire",
    nameAr: "كتان طبيعي وحجر كلسي",
    sectorFr: "Mode & Prêt-à-Porter",
    sectorAr: "أزياء وموضة راقية",
    categoryGroup: "mode",
    inspirationTag: "Éditorial Lin",
    mode: "light",
    pattern: "linen",
    defaultAccent: "#5A534A",
    pageBg:
      "radial-gradient(ellipse 75% 42% at 15% 0%, rgba(214, 206, 194, 0.30) 0%, transparent 62%), radial-gradient(ellipse 65% 46% at 88% 26%, rgba(186, 176, 162, 0.22) 0%, transparent 64%), linear-gradient(180deg, #F8F6F2 0%, #F2EFE9 52%, #EAE5DD 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 78% 40%, rgba(196, 186, 172, 0.26) 0%, transparent 72%), linear-gradient(135deg, #FAF8F4 0%, #EFEBE3 56%, #E6E0D6 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 252, 0.96) 0%, rgba(248, 245, 240, 0.99) 100%)",
    cardBorder: "rgba(90, 83, 74, 0.16)",
    textPrimary: "#181715",
    textMuted: "#68625B",
    buttonGradient:
      "linear-gradient(135deg, #272522 0%, #171614 55%, #0D0C0B 100%)",
    buttonText: "#FAF8F4",
    badgeText: "New Season",
    heroTitleFr: "Silhouettes pures,",
    heroAccentFr: "élégance intemporelle",
    heroTitleAr: "تصاميم هادئة،",
    heroAccentAr: "وأناقة لا تبطل موضتها",
    categoryHeadingFr: "Le vestiaire de saison",
    categoryHeadingAr: "تشكيلة الموسم",
    spotlightTitleFr: "Édition Capsule",
    spotlightSubFr: "Matières nobles, coupes impeccables et tons neutres",
    spotlightTitleAr: "إصدار محدود",
    spotlightSubAr: "أقمشة طبيعية وقصّات أنيقة لكل يوم",
    defaultCategories: [
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "sparkles" },
      { fr: "Robes & Ensembles", ar: "فساتين وأطقم", icon: "shirt" },
      { fr: "Sacs & Cuir", ar: "حقائب وجلد", icon: "shopping-bag" },
      { fr: "Basiques Chic", ar: "أساسيات أنيقة", icon: "tag" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(90, 83, 74, 0.30) 0%, transparent 55%), linear-gradient(135deg, #F8F6F2 0%, #E5DFD5 58%, #272522 100%)",
  },
  {
    id: "runway_graphite_noir",
    nameFr: "Graphite Défilé & Chrome",
    nameAr: "غرافيت فاخر ولمعة كروم",
    sectorFr: "Mode & Prêt-à-Porter",
    sectorAr: "أزياء فاخرة وسهرات",
    categoryGroup: "mode",
    inspirationTag: "Runway Dark",
    mode: "dark",
    pattern: "diagonal",
    defaultAccent: "#D4D8E2",
    pageBg:
      "radial-gradient(ellipse 72% 45% at 18% 0%, rgba(212, 216, 226, 0.11) 0%, transparent 62%), radial-gradient(ellipse 60% 45% at 86% 24%, rgba(148, 163, 184, 0.09) 0%, transparent 65%), linear-gradient(180deg, #090A0D 0%, #111318 52%, #0B0C10 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 40%, rgba(226, 232, 240, 0.15) 0%, rgba(148, 163, 184, 0.05) 48%, transparent 74%), linear-gradient(135deg, #0A0B0E 0%, #161920 52%, #0C0D11 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(26, 29, 36, 0.92) 0%, rgba(14, 16, 21, 0.96) 100%)",
    cardBorder: "rgba(226, 232, 240, 0.16)",
    textPrimary: "#F8FAFC",
    textMuted: "#A1A9B8",
    buttonGradient:
      "linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 55%, #CBD5E1 100%)",
    buttonText: "#0B0C10",
    badgeText: "Editorial",
    heroTitleFr: "Allure nocturne,",
    heroAccentFr: "coupe architecturale",
    heroTitleAr: "إطلالة عصرية،",
    heroAccentAr: "وتصميم يليق بذوقك",
    categoryHeadingFr: "Explorer la collection",
    categoryHeadingAr: "تصفّح التشكيلة",
    spotlightTitleFr: "Studio Couture",
    spotlightSubFr: "Pièces fortes en série limitée — livraison express",
    spotlightTitleAr: "ستوديو الأزياء",
    spotlightSubAr: "قطع مميزة بكميات محدودة وتوصيل سريع",
    defaultCategories: [
      { fr: "Pièces Soirée", ar: "أزياء سهرة", icon: "crown" },
      { fr: "Vestes & Manteaux", ar: "معاطف وسترات", icon: "shirt" },
      { fr: "Accessoires", ar: "إكسسوارات", icon: "gem" },
      { fr: "Édition Limitée", ar: "إصدار محدود", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(226, 232, 240, 0.32) 0%, transparent 55%), linear-gradient(135deg, #090A0D 0%, #1F242E 58%, #CBD5E1 100%)",
  },
  {
    id: "emeraude_velours_joaillerie",
    nameFr: "Émeraude Royale & Laiton",
    nameAr: "زمرّد ملكي ونحاس ذهبي",
    sectorFr: "Bijoux & Montres",
    sectorAr: "مجوهرات وساعات فاخرة",
    categoryGroup: "bijoux",
    inspirationTag: "Haute Joaillerie",
    mode: "dark",
    pattern: "marble",
    defaultAccent: "#DFC078",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 15% 0%, rgba(16, 118, 86, 0.20) 0%, transparent 62%), radial-gradient(ellipse 62% 45% at 88% 24%, rgba(223, 192, 120, 0.14) 0%, transparent 65%), linear-gradient(180deg, #06110E 0%, #0A1B16 52%, #07130F 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(223, 192, 120, 0.22) 0%, rgba(16, 118, 86, 0.14) 48%, transparent 74%), linear-gradient(135deg, #07130F 0%, #0E251E 52%, #081511 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(16, 36, 29, 0.90) 0%, rgba(9, 21, 17, 0.96) 100%)",
    cardBorder: "rgba(223, 192, 120, 0.24)",
    textPrimary: "#FBF8F1",
    textMuted: "#A9BEB6",
    buttonGradient:
      "linear-gradient(135deg, #F0D99B 0%, #D5B05E 55%, #B08833 100%)",
    buttonText: "#0A1712",
    badgeText: "✦ Joaillerie",
    heroTitleFr: "Éclat précieux,",
    heroAccentFr: "savoir-faire joaillier",
    heroTitleAr: "بريق فاخر،",
    heroAccentAr: "وصياغة تليق بك",
    categoryHeadingFr: "Nos créations précieuses",
    categoryHeadingAr: "تشكيلة المجوهرات والساعات",
    spotlightTitleFr: "Écrin Haute Joaillerie",
    spotlightSubFr: "Chaque pièce livrée dans son coffret velours signé",
    spotlightTitleAr: "علب مجوهرات فاخرة",
    spotlightSubAr: "تغليف مخملي راقي مثالي للهدايا",
    defaultCategories: [
      { fr: "Bagues & Alliances", ar: "خواتم", icon: "gem" },
      { fr: "Colliers & Pendentifs", ar: "سلاسل وقلادات", icon: "sparkles" },
      { fr: "Montres Luxe", ar: "ساعات فاخرة", icon: "watch" },
      { fr: "Coffrets Cadeaux", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(223, 192, 120, 0.55) 0%, transparent 55%), linear-gradient(135deg, #06110E 0%, #0F2B22 55%, #C9A24D 100%)",
  },
  {
    id: "travertin_arch_studio",
    nameFr: "Travertin & Chaux Studio",
    nameAr: "حجر ترافرتين وديكور معماري",
    sectorFr: "Maison, Déco & Artisanat",
    sectorAr: "ديكور منزلي وأثاث راقي",
    categoryGroup: "maison_deco",
    inspirationTag: "Studio Archi",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#6F6248",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(217, 206, 181, 0.38) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(196, 181, 152, 0.25) 0%, transparent 64%), linear-gradient(180deg, #F9F6F0 0%, #F2ECE1 52%, #EAE2D3 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(196, 179, 148, 0.28) 0%, transparent 72%), linear-gradient(135deg, #FAF7F1 0%, #EFE8DB 56%, #E5DBC9 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(248, 244, 236, 0.99) 100%)",
    cardBorder: "rgba(111, 98, 72, 0.18)",
    textPrimary: "#1F1C17",
    textMuted: "#6F685B",
    buttonGradient:
      "linear-gradient(135deg, #2C3E2D 0%, #1B2C1D 55%, #122014 100%)",
    buttonText: "#FAF8F3",
    badgeText: "✦ Design",
    heroTitleFr: "Objets d'âme,",
    heroAccentFr: "intérieurs apaisés",
    heroTitleAr: "قطع فنية،",
    heroAccentAr: "لمنزل دافئ ومريح",
    categoryHeadingFr: "Sublimez votre intérieur",
    categoryHeadingAr: "تشكيلة الديكور والمنزل",
    spotlightTitleFr: "Matières Naturelles",
    spotlightSubFr: "Céramique, pierre, bois massif et linge artisanal",
    spotlightTitleAr: "خامات طبيعية راقية",
    spotlightSubAr: "خزف، خشب طبيعي ولمسات ديكور فريدة",
    defaultCategories: [
      { fr: "Vases & Céramique", ar: "خزف ومزهريات", icon: "home" },
      { fr: "Luminaires", ar: "إضاءة", icon: "sparkles" },
      { fr: "Textiles & Tapis", ar: "منسوجات وسجاد", icon: "layers" },
      { fr: "Art de la Table", ar: "أدوات المائدة", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(111, 98, 72, 0.34) 0%, transparent 55%), linear-gradient(135deg, #F9F6F0 0%, #E5DAC6 58%, #1E2F20 100%)",
  },
  {
    id: "titanium_studio_light",
    nameFr: "Titane Brossé & Blanc Studio",
    nameAr: "تيتانيوم مصقول وستوديو أبيض",
    sectorFr: "High-Tech & Accessoires Pro",
    sectorAr: "إلكترونيات وإكسسوارات ذكية",
    categoryGroup: "tech_street",
    inspirationTag: "Industrial Tech",
    mode: "light",
    pattern: "atelier",
    defaultAccent: "#0055FF",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(203, 213, 225, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 24%, rgba(0, 85, 255, 0.08) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #F5F6F8 54%, #ECEEF2 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 78% 40%, rgba(0, 85, 255, 0.10) 0%, rgba(148, 163, 184, 0.12) 48%, transparent 74%), linear-gradient(135deg, #FFFFFF 0%, #F2F4F8 56%, #E6E9F0 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 249, 252, 0.99) 100%)",
    cardBorder: "rgba(15, 23, 42, 0.11)",
    textPrimary: "#0F1117",
    textMuted: "#5C6475",
    buttonGradient:
      "linear-gradient(135deg, #1E6BFF 0%, #0055FF 55%, #003EC2 100%)",
    buttonText: "#FFFFFF",
    badgeText: "⚡ Pro Tech",
    heroTitleFr: "Précision pure,",
    heroAccentFr: "technologie de pointe",
    heroTitleAr: "دقة هندسية،",
    heroAccentAr: "وتكنولوجيا حديثة",
    categoryHeadingFr: "Explorer l'équipement",
    categoryHeadingAr: "تصفّح المنتجات التقنية",
    spotlightTitleFr: "Design Industriel",
    spotlightSubFr: "Gadgets certifiés, audio studio et accessoires garantis",
    spotlightTitleAr: "أجهزة مضمونة 100%",
    spotlightSubAr: "إكسسوارات أصلية وصوتيات عالية الجودة",
    defaultCategories: [
      { fr: "Audio & Casques", ar: "سماعات وصوتيات", icon: "headphones" },
      { fr: "Smartwatches", ar: "ساعات ذكية", icon: "watch" },
      { fr: "Accessoires Pro", ar: "إكسسوارات", icon: "smartphone" },
      { fr: "Setup Bureau", ar: "تجهيز المكتب", icon: "laptop" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(0, 85, 255, 0.34) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #E2E7F0 58%, #0055FF 100%)",
  },
  {
    id: "matcha_ceramique_atelier",
    nameFr: "Matcha Doux & Céramique Crème",
    nameAr: "ماتشا ناعم وسيراميك كريمي",
    sectorFr: "Bio, Café & Gourmet",
    sectorAr: "طبيعي، قهوة ومأكولات راقية",
    categoryGroup: "bio_gourmet",
    inspirationTag: "Organic Atelier",
    mode: "light",
    pattern: "linen",
    defaultAccent: "#3B5941",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(196, 214, 188, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(226, 214, 190, 0.30) 0%, transparent 64%), linear-gradient(180deg, #FCFBF7 0%, #F5F3EA 52%, #ECE9DC 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(164, 192, 156, 0.24) 0%, rgba(217, 195, 152, 0.16) 46%, transparent 74%), linear-gradient(135deg, #FBFBF6 0%, #F0EFE3 56%, #E5E4D3 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 252, 0.97) 0%, rgba(248, 247, 240, 0.99) 100%)",
    cardBorder: "rgba(59, 89, 65, 0.16)",
    textPrimary: "#1A221B",
    textMuted: "#5E6B60",
    buttonGradient:
      "linear-gradient(135deg, #4A6F51 0%, #36543C 55%, #243C29 100%)",
    buttonText: "#FCFBF7",
    badgeText: "✦ 100% Naturel",
    heroTitleFr: "Récoltes choisies,",
    heroAccentFr: "plaisir authentique",
    heroTitleAr: "مذاق أصيل،",
    heroAccentAr: "ومنتجات طبيعية مختارة",
    categoryHeadingFr: "Saveurs & Bien-être",
    categoryHeadingAr: "تشكيلة المنتجات الطبيعية",
    spotlightTitleFr: "Épicerie Fine & Bio",
    spotlightSubFr: "Miels rares, thés, cafés de spécialité & douceurs artisanales",
    spotlightTitleAr: "منتجات صحية وفريدة",
    spotlightSubAr: "عسل طبيعي، شاي، قهوة مختصة وحلويات صحية",
    defaultCategories: [
      { fr: "Thé & Matcha", ar: "شاي وماتشا", icon: "coffee" },
      { fr: "Miels & Huiles", ar: "عسل وزيوت", icon: "leaf" },
      { fr: "Gourmandises", ar: "حلويات طبيعية", icon: "cake" },
      { fr: "Coffrets Terroir", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(59, 89, 65, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FCFBF7 0%, #DDE5D6 56%, #36543C 100%)",
  },

  /* ============================================================================
   * 16 BACKGROUNDS SUPPLÉMENTAIRES ECOMM.DESIGN (2 PAR CATÉGORIE — ZERO PERSONNE)
   * Verre Cannelé, Terrazzo Minéral, Cachemire, Onyx Or Rose, Béton Suisse, Espresso
   * ============================================================================ */
  // PARFUMERIE & OUD (+2)
  {
    id: "santal_creme_fluted",
    nameFr: "Santal Crème & Verre Cannelé",
    nameAr: "خشب الصندل وزجاج مخطّط",
    sectorFr: "Parfumerie & Oud",
    sectorAr: "عطور وعود فاخر",
    categoryGroup: "parfum",
    inspirationTag: "Fluted Luxury",
    mode: "light",
    pattern: "fluted",
    defaultAccent: "#9A6F45",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 16% 0%, rgba(214, 189, 158, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 45% at 86% 26%, rgba(154, 111, 69, 0.16) 0%, transparent 65%), linear-gradient(180deg, #FBF8F3 0%, #F4ECE1 52%, #EAE0D1 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 40%, rgba(196, 162, 122, 0.25) 0%, transparent 72%), linear-gradient(135deg, #FCF9F4 0%, #F2E9DB 56%, #E7D9C5 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(249, 244, 236, 0.99) 100%)",
    cardBorder: "rgba(154, 111, 69, 0.19)",
    textPrimary: "#1D1712",
    textMuted: "#736558",
    buttonGradient:
      "linear-gradient(135deg, #A97D50 0%, #875E36 55%, #614122 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Santal",
    heroTitleFr: "Bois de santal,",
    heroAccentFr: "sillage velouté",
    heroTitleAr: "دفء الصندل،",
    heroAccentAr: "وأناقة عطرية ناعمة",
    categoryHeadingFr: "Maison des Senteurs",
    categoryHeadingAr: "تشكيلة العطور الراقية",
    spotlightTitleFr: "Collection Boisée",
    spotlightSubFr: "Santal crémeux, vanille sèche et cèdre blanc",
    spotlightTitleAr: "تشكيلة الأخشاب",
    spotlightSubAr: "صندل ناعم وفانيليا فاخرة بثبات يدوم",
    defaultCategories: [
      { fr: "Parfums Boisés", ar: "عطور خشبية", icon: "sparkles" },
      { fr: "Extraits", ar: "خلاصات", icon: "flame" },
      { fr: "Bougies Luxe", ar: "شموع فاخرة", icon: "star" },
      { fr: "Coffrets", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 35%, rgba(154, 111, 69, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FBF8F3 0%, #E7D9C5 58%, #875E36 100%)",
  },
  {
    id: "velours_nuit_encens",
    nameFr: "Velours Prune & Cuivre Doré",
    nameAr: "مخمل ليلي ونحاس ذهبي",
    sectorFr: "Parfumerie & Oud",
    sectorAr: "عطور وعود فاخر",
    categoryGroup: "parfum",
    inspirationTag: "Nocturne Luxe",
    mode: "dark",
    pattern: "fluted",
    defaultAccent: "#DFA273",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(124, 58, 92, 0.22) 0%, transparent 62%), radial-gradient(ellipse 64% 46% at 88% 26%, rgba(223, 162, 115, 0.14) 0%, transparent 65%), linear-gradient(180deg, #0C090F 0%, #160F1A 52%, #0E0A11 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(223, 162, 115, 0.24) 0%, rgba(124, 58, 92, 0.14) 48%, transparent 74%), linear-gradient(135deg, #0D0910 0%, #1C1222 54%, #100B14 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(31, 22, 37, 0.92) 0%, rgba(17, 12, 21, 0.96) 100%)",
    cardBorder: "rgba(223, 162, 115, 0.24)",
    textPrimary: "#FAF5F8",
    textMuted: "#BCAAB6",
    buttonGradient:
      "linear-gradient(135deg, #F0BC91 0%, #D9925D 55%, #B06938 100%)",
    buttonText: "#160D09",
    badgeText: "★ Privé",
    heroTitleFr: "Nuit d'encens,",
    heroAccentFr: "élixir magnétique",
    heroTitleAr: "عطر الليل،",
    heroAccentAr: "وجاذبية لا تُنسى",
    categoryHeadingFr: "Fragrances de Soirée",
    categoryHeadingAr: "عطور السهرة الفاخرة",
    spotlightTitleFr: "Édition Nocturne",
    spotlightSubFr: "Sillages profonds, rose noire et cuir ambré",
    spotlightTitleAr: "إصدار ليلي خاص",
    spotlightSubAr: "مزيج فاخر من العنبر والورد الداكن",
    defaultCategories: [
      { fr: "Parfums Intense", ar: "عطور مركّزة", icon: "flame" },
      { fr: "Oud Royal", ar: "عود ملكي", icon: "crown" },
      { fr: "Huiles Pures", ar: "زيوت صافية", icon: "droplets" },
      { fr: "Coffrets Soirée", ar: "علب سهرة", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(223, 162, 115, 0.55) 0%, transparent 55%), linear-gradient(135deg, #0C090F 0%, #24152B 55%, #C98250 100%)",
  },

  // BEAUTÉ & SOINS (+2)
  {
    id: "perle_nacre_glass",
    nameFr: "Nacre Perlée & Brume Claire",
    nameAr: "لؤلؤ ناصع وإشراقة صافية",
    sectorFr: "Cosmétiques & Beauté",
    sectorAr: "تجميل وعناية بالبشرة",
    categoryGroup: "beaute",
    inspirationTag: "Glass Skin",
    mode: "light",
    pattern: "aurora",
    defaultAccent: "#C28B7E",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 16% 0%, rgba(235, 222, 232, 0.36) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 86% 24%, rgba(226, 236, 248, 0.36) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 54%, #F4F5F9 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 76% 40%, rgba(224, 184, 178, 0.24) 0%, rgba(212, 228, 248, 0.20) 48%, transparent 74%), linear-gradient(135deg, #FFFFFF 0%, #F7F6FA 55%, #EFF1F7 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, rgba(249, 250, 253, 0.96) 100%)",
    cardBorder: "rgba(194, 139, 126, 0.18)",
    textPrimary: "#1B191C",
    textMuted: "#736D75",
    buttonGradient:
      "linear-gradient(135deg, #D59E92 0%, #BC8275 55%, #9B6458 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Glass Glow",
    heroTitleFr: "Peau de nacre,",
    heroAccentFr: "éclat cristallin",
    heroTitleAr: "بشرة صافية،",
    heroAccentAr: "وإشراقة كاللؤلؤ",
    categoryHeadingFr: "Soins Haute Clarté",
    categoryHeadingAr: "تشكيلة العناية الفائقة",
    spotlightTitleFr: "Laboratoire Beauté",
    spotlightSubFr: "Sérums hydratants, acide hyaluronique & soins doux",
    spotlightTitleAr: "مختبر العناية بالبشرة",
    spotlightSubAr: "سيروم مرطّب ومنتجات لطيفة لبشرة متألقة",
    defaultCategories: [
      { fr: "Sérums Éclat", ar: "سيروم إشراقة", icon: "sparkles" },
      { fr: "Crèmes Hydratantes", ar: "كريمات ترطيب", icon: "droplets" },
      { fr: "Masques", ar: "ماسكات", icon: "heart" },
      { fr: "Coffrets Glow", ar: "مجموعات عناية", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 35%, rgba(194, 139, 126, 0.34) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #F0EFF6 58%, #C28B7E 100%)",
  },
  {
    id: "figue_velours_skincare",
    nameFr: "Figue Velours & Or Rose",
    nameAr: "تين مخملي وذهب وردي",
    sectorFr: "Cosmétiques & Beauté",
    sectorAr: "تجميل ومكياج فاخر",
    categoryGroup: "beaute",
    inspirationTag: "Luxe Beauty",
    mode: "dark",
    pattern: "silk",
    defaultAccent: "#E8A8B4",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(168, 72, 108, 0.20) 0%, transparent 62%), radial-gradient(ellipse 65% 45% at 88% 26%, rgba(232, 168, 180, 0.14) 0%, transparent 65%), linear-gradient(180deg, #130B10 0%, #1E1119 52%, #150C12 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(232, 168, 180, 0.24) 0%, rgba(168, 72, 108, 0.14) 48%, transparent 74%), linear-gradient(135deg, #140B10 0%, #26141F 54%, #170D13 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(40, 22, 33, 0.92) 0%, rgba(23, 13, 19, 0.96) 100%)",
    cardBorder: "rgba(232, 168, 180, 0.22)",
    textPrimary: "#FDF6F8",
    textMuted: "#C7AEB6",
    buttonGradient:
      "linear-gradient(135deg, #F5C2CB 0%, #E093A2 55%, #BD6B7B 100%)",
    buttonText: "#1C0C12",
    badgeText: "♥ Prestige",
    heroTitleFr: "Beauté velours,",
    heroAccentFr: "éclat haute couture",
    heroTitleAr: "جمال مخملي،",
    heroAccentAr: "وأناقة تليق بك",
    categoryHeadingFr: "Maquillage & Soins",
    categoryHeadingAr: "مكياج وعناية راقية",
    spotlightTitleFr: "Collection Velours",
    spotlightSubFr: "Teintes sublimes, textures soyeuses et longue tenue",
    spotlightTitleAr: "تشكيلة مخملية",
    spotlightSubAr: "ألوان فاخرة وثبات يدوم طوال اليوم",
    defaultCategories: [
      { fr: "Rouges & Lèvres", ar: "أحمر شفاه", icon: "heart" },
      { fr: "Teint & Glow", ar: "بشرة وإشراقة", icon: "sparkles" },
      { fr: "Yeux", ar: "مكياج عيون", icon: "star" },
      { fr: "Coffrets Maquillage", ar: "علب مكياج", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(232, 168, 180, 0.52) 0%, transparent 55%), linear-gradient(135deg, #130B10 0%, #2C1724 55%, #D68494 100%)",
  },

  // MODE & COUTURE (+2)
  {
    id: "cachemire_avoine_paris",
    nameFr: "Cachemire Avoine & Encre",
    nameAr: "كشمير ناعم وأسود أنيق",
    sectorFr: "Mode & Prêt-à-Porter",
    sectorAr: "أزياء وموضة راقية",
    categoryGroup: "mode",
    inspirationTag: "The Row Style",
    mode: "light",
    pattern: "linen",
    defaultAccent: "#2A2623",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(226, 214, 196, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(196, 182, 164, 0.22) 0%, transparent 64%), linear-gradient(180deg, #FAF7F2 0%, #F3EDE3 52%, #EAE2D5 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 78% 40%, rgba(208, 192, 170, 0.25) 0%, transparent 72%), linear-gradient(135deg, #FBF9F5 0%, #F0E9DD 56%, #E6DDD0 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 252, 0.96) 0%, rgba(249, 246, 241, 0.99) 100%)",
    cardBorder: "rgba(42, 38, 35, 0.14)",
    textPrimary: "#141210",
    textMuted: "#6B645C",
    buttonGradient:
      "linear-gradient(135deg, #2B2724 0%, #181513 55%, #0A0908 100%)",
    buttonText: "#FAF7F2",
    badgeText: "Lookbook",
    heroTitleFr: "Luxe discret,",
    heroAccentFr: "matières d'exception",
    heroTitleAr: "أناقة هادئة،",
    heroAccentAr: "وخامات فاخرة لكل موسم",
    categoryHeadingFr: "Collections Mode",
    categoryHeadingAr: "تشكيلة الأزياء",
    spotlightTitleFr: "Atelier Cachemire",
    spotlightSubFr: "Coupes fluides, finitions main & palette intemporelle",
    spotlightTitleAr: "تصاميم راقية",
    spotlightSubAr: "قصّات عصرية وخامات مختارة بعناية",
    defaultCategories: [
      { fr: "Robes & Tuniques", ar: "فساتين", icon: "shirt" },
      { fr: "Ensembles Chic", ar: "أطقم أنيقة", icon: "sparkles" },
      { fr: "Sacs & Chaussures", ar: "حقائب وأحذية", icon: "shopping-bag" },
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(42, 38, 35, 0.28) 0%, transparent 55%), linear-gradient(135deg, #FAF7F2 0%, #E7DDD0 58%, #181513 100%)",
  },
  {
    id: "ardoise_londres_editorial",
    nameFr: "Ardoise Londres & Ivoire",
    nameAr: "رمادي لندني وعاجي راقي",
    sectorFr: "Mode & Prêt-à-Porter",
    sectorAr: "أزياء ومعاطف عصرية",
    categoryGroup: "mode",
    inspirationTag: "London Editorial",
    mode: "dark",
    pattern: "fluted",
    defaultAccent: "#E2D5BE",
    pageBg:
      "radial-gradient(ellipse 74% 44% at 15% 0%, rgba(148, 163, 184, 0.14) 0%, transparent 62%), radial-gradient(ellipse 62% 45% at 88% 26%, rgba(226, 213, 190, 0.10) 0%, transparent 65%), linear-gradient(180deg, #0D1016 0%, #141922 52%, #0E1219 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(226, 213, 190, 0.16) 0%, rgba(148, 163, 184, 0.08) 48%, transparent 74%), linear-gradient(135deg, #0F131A 0%, #1A212E 54%, #10141C 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(28, 35, 48, 0.92) 0%, rgba(16, 20, 28, 0.96) 100%)",
    cardBorder: "rgba(226, 213, 190, 0.20)",
    textPrimary: "#F8F6F2",
    textMuted: "#A6B0C2",
    buttonGradient:
      "linear-gradient(135deg, #EFE5D3 0%, #D9C7A7 55%, #B9A27B 100%)",
    buttonText: "#10141C",
    badgeText: "Runway",
    heroTitleFr: "Ligne urbaine,",
    heroAccentFr: "allure singulière",
    heroTitleAr: "أناقة عصرية،",
    heroAccentAr: "بلمسة أوروبية فاخرة",
    categoryHeadingFr: "Le Vestiaire",
    categoryHeadingAr: "تصفّح الملابس",
    spotlightTitleFr: "Édition Automne-Hiver",
    spotlightSubFr: "Manteaux structurés, maille fine et pièces iconiques",
    spotlightTitleAr: "تشكيلة الموسم",
    spotlightSubAr: "معاطف وسترات مصمّمة بأعلى جودة",
    defaultCategories: [
      { fr: "Vestes & Blazers", ar: "بليزر وسترات", icon: "shirt" },
      { fr: "Pantalons & Jupes", ar: "سراويل وتنانير", icon: "layers" },
      { fr: "Maroquinerie", ar: "حقائب جلد", icon: "shopping-bag" },
      { fr: "Best-sellers", ar: "الأكثر مبيعاً", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(226, 213, 190, 0.36) 0%, transparent 55%), linear-gradient(135deg, #0D1016 0%, #1F2838 58%, #D9C7A7 100%)",
  },

  // BIJOUX & MONTRES (+2)
  {
    id: "onyx_or_rose_joaillerie",
    nameFr: "Onyx Pur & Or Rose",
    nameAr: "أونيكس أسود وذهب وردي",
    sectorFr: "Bijoux & Montres",
    sectorAr: "مجوهرات وساعات فاخرة",
    categoryGroup: "bijoux",
    inspirationTag: "Fine Rose Gold",
    mode: "dark",
    pattern: "marble",
    defaultAccent: "#E5AA9B",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(229, 170, 155, 0.14) 0%, transparent 62%), radial-gradient(ellipse 64% 46% at 88% 24%, rgba(196, 134, 120, 0.10) 0%, transparent 65%), linear-gradient(180deg, #08080A 0%, #111013 52%, #0A090C 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(229, 170, 155, 0.24) 0%, rgba(180, 118, 106, 0.08) 48%, transparent 74%), linear-gradient(135deg, #09090B 0%, #171417 54%, #0B0A0C 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(28, 24, 27, 0.92) 0%, rgba(15, 13, 16, 0.96) 100%)",
    cardBorder: "rgba(229, 170, 155, 0.24)",
    textPrimary: "#FDF8F6",
    textMuted: "#BDAEA9",
    buttonGradient:
      "linear-gradient(135deg, #F3C4B8 0%, #DE9C8B 55%, #BA7666 100%)",
    buttonText: "#160D0B",
    badgeText: "✦ Or Rose",
    heroTitleFr: "Éclat d'or rose,",
    heroAccentFr: "finesse absolue",
    heroTitleAr: "بريق الذهب الوردي،",
    heroAccentAr: "ونعومة لا تُقاوم",
    categoryHeadingFr: "Joaillerie Fine",
    categoryHeadingAr: "مجوهرات ناعمة وفاخرة",
    spotlightTitleFr: "Créations Précieuses",
    spotlightSubFr: "Acier inoxydable doré, argent 925 et pierres fines",
    spotlightTitleAr: "قطع مميّزة",
    spotlightSubAr: "فضة 925 ومجوهرات مقاومة للماء مع تغليف فاخر",
    defaultCategories: [
      { fr: "Colliers Fins", ar: "سلاسل ناعمة", icon: "sparkles" },
      { fr: "Bagues", ar: "خواتم", icon: "gem" },
      { fr: "Bracelets", ar: "أساور", icon: "heart" },
      { fr: "Montres", ar: "ساعات", icon: "watch" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(229, 170, 155, 0.55) 0%, transparent 55%), linear-gradient(135deg, #08080A 0%, #1F191C 55%, #D49080 100%)",
  },
  {
    id: "quartz_champagne_galerie",
    nameFr: "Quartz Champagne & Marbre",
    nameAr: "كوارتز شامبانيا ورخام ناعم",
    sectorFr: "Bijoux & Montres",
    sectorAr: "مجوهرات وإكسسوارات راقية",
    categoryGroup: "bijoux",
    inspirationTag: "Mejuri Chic",
    mode: "light",
    pattern: "marble",
    defaultAccent: "#B89352",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(235, 220, 192, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 24%, rgba(184, 147, 82, 0.14) 0%, transparent 64%), linear-gradient(180deg, #FDFBF8 0%, #F7F3EC 52%, #EFE9DF 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(214, 184, 130, 0.24) 0%, transparent 72%), linear-gradient(135deg, #FEFDFB 0%, #F4EEE3 56%, #EAE0D0 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 253, 0.97) 0%, rgba(250, 247, 241, 0.99) 100%)",
    cardBorder: "rgba(184, 147, 82, 0.20)",
    textPrimary: "#1B1712",
    textMuted: "#73685B",
    buttonGradient:
      "linear-gradient(135deg, #CFA966 0%, #B48B44 55%, #8F6B2C 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ 18K Style",
    heroTitleFr: "Bijoux du jour,",
    heroAccentFr: "éclat éternel",
    heroTitleAr: "مجوهرات يومية،",
    heroAccentAr: "ولمعة تدوم دائماً",
    categoryHeadingFr: "Explorer les bijoux",
    categoryHeadingAr: "تصفّح المجوهرات",
    spotlightTitleFr: "Galerie Joaillerie",
    spotlightSubFr: "Pièces délicates à porter chaque jour ou en parure",
    spotlightTitleAr: "أناقة كل يوم",
    spotlightSubAr: "قطع ناعمة تناسب كل الإطلالات والمناسبات",
    defaultCategories: [
      { fr: "Boucles d'oreilles", ar: "أقراط", icon: "sparkles" },
      { fr: "Bagues & Joncs", ar: "خواتم وأساور", icon: "gem" },
      { fr: "Parures", ar: "أطقم كاملة", icon: "crown" },
      { fr: "Idées Cadeaux", ar: "هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(184, 147, 82, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FDFBF8 0%, #EBE1D0 58%, #B48B44 100%)",
  },

  // MAISON & ARTISANAT (+2)
  {
    id: "argile_sable_terrazzo",
    nameFr: "Argile Douce & Terrazzo",
    nameAr: "طين دافئ وتيرازو معماري",
    sectorFr: "Maison, Déco & Artisanat",
    sectorAr: "ديكور وخزف تقليدي",
    categoryGroup: "maison_deco",
    inspirationTag: "Ferm Ceramic",
    mode: "light",
    pattern: "terrazzo",
    defaultAccent: "#B85D3B",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(226, 198, 174, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(184, 93, 59, 0.14) 0%, transparent 64%), linear-gradient(180deg, #FBF8F4 0%, #F4ECE3 52%, #EBE0D4 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(206, 148, 114, 0.24) 0%, transparent 72%), linear-gradient(135deg, #FCF9F5 0%, #F1E6DA 56%, #E6D7C6 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(249, 244, 238, 0.99) 100%)",
    cardBorder: "rgba(184, 93, 59, 0.18)",
    textPrimary: "#211713",
    textMuted: "#756358",
    buttonGradient:
      "linear-gradient(135deg, #CA6C48 0%, #B25634 55%, #8D3E21 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Fait Main",
    heroTitleFr: "Terre & forme,",
    heroAccentFr: "art de vivre",
    heroTitleAr: "فن الطين،",
    heroAccentAr: "ولمسة ديكور أصيلة",
    categoryHeadingFr: "Objets & Décoration",
    categoryHeadingAr: "ديكور وتحف منزلية",
    spotlightTitleFr: "Atelier Céramique",
    spotlightSubFr: "Pièces façonnées à la main pour un intérieur chaleureux",
    spotlightTitleAr: "ورشة الخزف اليدوي",
    spotlightSubAr: "قطع مصنوعة يدوياً تضفي دفئاً على منزلك",
    defaultCategories: [
      { fr: "Céramique & Vases", ar: "خزف وفخار", icon: "home" },
      { fr: "Tapis & Tissage", ar: "زرابي ومنسوجات", icon: "layers" },
      { fr: "Bougies & Déco", ar: "شموع وديكور", icon: "flame" },
      { fr: "Table & Cuisine", ar: "مائدة ومطبخ", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(184, 93, 59, 0.42) 0%, transparent 55%), linear-gradient(135deg, #FBF8F4 0%, #E8D9C8 58%, #B25634 100%)",
  },
  {
    id: "noyer_architecte_dark",
    nameFr: "Noyer Massif & Laiton Brossé",
    nameAr: "خشب جوز فاخر ونحاس مصقول",
    sectorFr: "Maison, Déco & Mobilier",
    sectorAr: "أثاث وديكور منزلي فاخر",
    categoryGroup: "maison_deco",
    inspirationTag: "Dark Interior",
    mode: "dark",
    pattern: "fluted",
    defaultAccent: "#D8B36A",
    pageBg:
      "radial-gradient(ellipse 74% 44% at 15% 0%, rgba(164, 118, 62, 0.18) 0%, transparent 62%), radial-gradient(ellipse 64% 46% at 88% 24%, rgba(216, 179, 106, 0.12) 0%, transparent 65%), linear-gradient(180deg, #100C09 0%, #19130E 52%, #110D0A 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(216, 179, 106, 0.22) 0%, rgba(138, 96, 48, 0.12) 48%, transparent 74%), linear-gradient(135deg, #110D0A 0%, #211811 54%, #130E0B 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(35, 26, 19, 0.92) 0%, rgba(20, 15, 11, 0.96) 100%)",
    cardBorder: "rgba(216, 179, 106, 0.22)",
    textPrimary: "#FAF5EE",
    textMuted: "#BDAE9C",
    buttonGradient:
      "linear-gradient(135deg, #E8C988 0%, #CEAA60 55%, #A6823A 100%)",
    buttonText: "#161009",
    badgeText: "✦ Design",
    heroTitleFr: "Bois noble,",
    heroAccentFr: "design architectural",
    heroTitleAr: "أثاث فاخر،",
    heroAccentAr: "وتصميم معماري دافئ",
    categoryHeadingFr: "Collection Intérieur",
    categoryHeadingAr: "تشكيلة الأثاث والإضاءة",
    spotlightTitleFr: "Mobilier & Luminaires",
    spotlightSubFr: "Lignes contemporaines, bois massif et finitions laiton",
    spotlightTitleAr: "ديكور وإضاءة راقية",
    spotlightSubAr: "لمسات معمارية عصرية لغرف المعيشة والمكاتب",
    defaultCategories: [
      { fr: "Luminaires", ar: "إضاءة", icon: "sparkles" },
      { fr: "Mobilier", ar: "أثاث", icon: "home" },
      { fr: "Objets Design", ar: "تحف عصرية", icon: "gem" },
      { fr: "Tableaux & Murs", ar: "لوحات حائطية", icon: "layers" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(216, 179, 106, 0.50) 0%, transparent 55%), linear-gradient(135deg, #100C09 0%, #241A12 55%, #C49E52 100%)",
  },

  // HIGH-TECH & STREET (+2)
  {
    id: "obsidian_emerald_tech",
    nameFr: "Obsidienne & Néon Menthe",
    nameAr: "أسود تقني ولمعة نعناع نيون",
    sectorFr: "High-Tech & Gaming",
    sectorAr: "تكنولوجيا وألعاب إلكترونية",
    categoryGroup: "tech_street",
    inspirationTag: "Hardware Dark",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#10E5A0",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(16, 229, 160, 0.14) 0%, transparent 62%), radial-gradient(ellipse 64% 46% at 88% 24%, rgba(14, 165, 233, 0.10) 0%, transparent 65%), linear-gradient(180deg, #070A0C 0%, #0D1317 52%, #080C0F 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(16, 229, 160, 0.20) 0%, rgba(14, 165, 233, 0.08) 48%, transparent 74%), linear-gradient(135deg, #080B0E 0%, #111A1F 54%, #090E11 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(18, 27, 32, 0.92) 0%, rgba(10, 15, 19, 0.96) 100%)",
    cardBorder: "rgba(16, 229, 160, 0.22)",
    textPrimary: "#F4FAF8",
    textMuted: "#9AB4AE",
    buttonGradient:
      "linear-gradient(135deg, #34F5B7 0%, #10D996 55%, #07A873 100%)",
    buttonText: "#05140E",
    badgeText: "⚡ Next-Gen",
    heroTitleFr: "Puissance pure,",
    heroAccentFr: "précision pro",
    heroTitleAr: "أداء فائق،",
    heroAccentAr: "وتجربة تقنية متكاملة",
    categoryHeadingFr: "Gear & Setup Pro",
    categoryHeadingAr: "أجهزة وإكسسوارات",
    spotlightTitleFr: "Pro Gaming & Audio",
    spotlightSubFr: "Matériel haute performance testé et garanti en Tunisie",
    spotlightTitleAr: "معدات احترافية",
    spotlightSubAr: "أحدث الإكسسوارات للألعاب والعمل بأفضل سعر",
    defaultCategories: [
      { fr: "Audio & Micros", ar: "سماعات وميكروفون", icon: "headphones" },
      { fr: "Claviers & Souris", ar: "لوحات مفاتيح وماوس", icon: "laptop" },
      { fr: "Smart Tech", ar: "أجهزة ذكية", icon: "smartphone" },
      { fr: "Packs Setup", ar: "باقات جاهزة", icon: "zap" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(16, 229, 160, 0.48) 0%, transparent 55%), linear-gradient(135deg, #070A0C 0%, #122126 55%, #0FD190 100%)",
  },
  {
    id: "beton_suisse_minimal",
    nameFr: "Béton Suisse & Orange Signal",
    nameAr: "إسمنت سويسري وبرتقالي جريء",
    sectorFr: "High-Tech, Design & Street",
    sectorAr: "تقنية وتصميم صناعي عصري",
    categoryGroup: "tech_street",
    inspirationTag: "Swiss Industrial",
    mode: "light",
    pattern: "terrazzo",
    defaultAccent: "#F24E1E",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(203, 207, 214, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 24%, rgba(242, 78, 30, 0.08) 0%, transparent 64%), linear-gradient(180deg, #F6F7F8 0%, #ECEEF0 54%, #E3E5E8 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 78% 40%, rgba(242, 78, 30, 0.11) 0%, rgba(148, 155, 168, 0.12) 48%, transparent 74%), linear-gradient(135deg, #F7F8F9 0%, #EBEDF0 56%, #E0E3E7 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(247, 248, 250, 0.99) 100%)",
    cardBorder: "rgba(20, 22, 26, 0.14)",
    textPrimary: "#111214",
    textMuted: "#5F646D",
    buttonGradient:
      "linear-gradient(135deg, #FF6436 0%, #F24E1E 55%, #D13A0E 100%)",
    buttonText: "#FFFFFF",
    badgeText: "NEW DROP",
    heroTitleFr: "Design radical,",
    heroAccentFr: "précision suisse",
    heroTitleAr: "تصميم جريء،",
    heroAccentAr: "ودقّة هندسية عالية",
    categoryHeadingFr: "Catalogue Produits",
    categoryHeadingAr: "تصفّح المنتجات",
    spotlightTitleFr: "Édition Industrielle",
    spotlightSubFr: "Objets tech, sneakers & accessoires au design iconique",
    spotlightTitleAr: "تصميم صناعي فريد",
    spotlightSubAr: "منتجات عصرية ومبتكرة بلمسة سويسرية",
    defaultCategories: [
      { fr: "Gadgets Design", ar: "أجهزة مبتكرة", icon: "zap" },
      { fr: "Sneakers & Street", ar: "سنيكرز", icon: "shopping-bag" },
      { fr: "Audio", ar: "صوتيات", icon: "headphones" },
      { fr: "Éditions Limitées", ar: "إصدارات محدودة", icon: "star" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(242, 78, 30, 0.44) 0%, transparent 55%), linear-gradient(135deg, #F6F7F8 0%, #DEE1E6 58%, #F24E1E 100%)",
  },

  // BIO, CAFÉ & GOURMET (+2)
  {
    id: "espresso_roast_atelier",
    nameFr: "Café Torréfié & Crème Vanille",
    nameAr: "قهوة محمّصة وكريمة فانيليا",
    sectorFr: "Pâtisserie, Café & Chocolat",
    sectorAr: "قهوة مختصة وحلويات فاخرة",
    categoryGroup: "bio_gourmet",
    inspirationTag: "Roastery Dark",
    mode: "dark",
    pattern: "linen",
    defaultAccent: "#E2B576",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(196, 138, 72, 0.18) 0%, transparent 62%), radial-gradient(ellipse 64% 46% at 88% 24%, rgba(226, 181, 118, 0.12) 0%, transparent 65%), linear-gradient(180deg, #120B08 0%, #1C120D 52%, #140C09 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 76% 42%, rgba(226, 181, 118, 0.24) 0%, rgba(146, 86, 40, 0.12) 48%, transparent 74%), linear-gradient(135deg, #130C08 0%, #241710 54%, #150D09 100%)",
    cardBg:
      "linear-gradient(165deg, rgba(38, 25, 18, 0.92) 0%, rgba(21, 14, 10, 0.96) 100%)",
    cardBorder: "rgba(226, 181, 118, 0.24)",
    textPrimary: "#FCF6EE",
    textMuted: "#C6B29E",
    buttonGradient:
      "linear-gradient(135deg, #F0CA92 0%, #D9A45C 55%, #B27B34 100%)",
    buttonText: "#170E08",
    badgeText: "☕ Artisanal",
    heroTitleFr: "Arômes intenses,",
    heroAccentFr: "plaisir torréfié",
    heroTitleAr: "نكهة أصيلة،",
    heroAccentAr: "وقهوة وحلويات مختارة",
    categoryHeadingFr: "La Carte Gourmet",
    categoryHeadingAr: "تشكيلة القهوة والحلويات",
    spotlightTitleFr: "Torréfaction & Chocolat",
    spotlightSubFr: "Cafés de spécialité, pralines artisanales & coffrets",
    spotlightTitleAr: "تحميص فاخر وشوكولاتة",
    spotlightSubAr: "أجود أنواع القهوة والحلويات التونسية والعالمية",
    defaultCategories: [
      { fr: "Cafés de Spécialité", ar: "قهوة مختصة", icon: "coffee" },
      { fr: "Chocolats Fins", ar: "شوكولاتة فاخرة", icon: "cake" },
      { fr: "Pâtisseries", ar: "حلويات", icon: "sparkles" },
      { fr: "Coffrets Dégustation", ar: "علب تذوّق", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(226, 181, 118, 0.54) 0%, transparent 55%), linear-gradient(135deg, #120B08 0%, #2B1A11 55%, #C9914A 100%)",
  },
  {
    id: "miel_figuier_terroir",
    nameFr: "Miel Doré & Pierre Chaude",
    nameAr: "عسل ذهبي وحجر طبيعي دافئ",
    sectorFr: "Bio, Miel & Terroir",
    sectorAr: "عسل طبيعي ومنتجات بيو",
    categoryGroup: "bio_gourmet",
    inspirationTag: "Harvest Organic",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#B67622",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(242, 212, 152, 0.36) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(212, 168, 92, 0.18) 0%, transparent 64%), linear-gradient(180deg, #FDFBF5 0%, #F8F2E4 52%, #EFE6D2 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(228, 182, 98, 0.26) 0%, transparent 72%), linear-gradient(135deg, #FEFDF8 0%, #F5ECDA 56%, #EBDEC4 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 250, 0.97) 0%, rgba(250, 246, 236, 0.99) 100%)",
    cardBorder: "rgba(182, 118, 34, 0.18)",
    textPrimary: "#221A0E",
    textMuted: "#75654D",
    buttonGradient:
      "linear-gradient(135deg, #CF8D32 0%, #B3721C 55%, #8C550E 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Terroir Pur",
    heroTitleFr: "Trésors purs,",
    heroAccentFr: "récolte du terroir",
    heroTitleAr: "خيرات الطبيعة،",
    heroAccentAr: "أصلية 100% من المنبع",
    categoryHeadingFr: "Nos Produits Naturels",
    categoryHeadingAr: "منتجاتنا الطبيعية",
    spotlightTitleFr: "Qualité Fermière",
    spotlightSubFr: "Miels purs, huiles pressées à froid & épices choisies",
    spotlightTitleAr: "جودة طبيعية مضمونة",
    spotlightSubAr: "عسل صافي، زيوت طبيعية ومنتجات صحية",
    defaultCategories: [
      { fr: "Miels Rares", ar: "عسل طبيعي", icon: "sparkles" },
      { fr: "Huiles Bio", ar: "زيوت بيو", icon: "droplets" },
      { fr: "Épices & Plantes", ar: "توابل وأعشاب", icon: "leaf" },
      { fr: "Packs Famille", ar: "باقات عائلية", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(182, 118, 34, 0.45) 0%, transparent 55%), linear-gradient(135deg, #FDFBF5 0%, #EDE0C6 58%, #B3721C 100%)",
  },

  // BÉBÉ & MULTI-BOUTIQUE (+2)
  {
    id: "coton_ciel_nuage",
    nameFr: "Coton Doux & Brume Ciel",
    nameAr: "قطن ناعم وسماء هادئة",
    sectorFr: "Bébé, Enfants & Puériculture",
    sectorAr: "أطفال ومستلزمات الرضّع",
    categoryGroup: "bebe_multi",
    inspirationTag: "Soft Nursery",
    mode: "light",
    pattern: "aurora",
    defaultAccent: "#4E82BC",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(191, 219, 254, 0.36) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 26%, rgba(224, 231, 255, 0.32) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #F6FAFE 54%, #EDF4FC 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 76% 42%, rgba(147, 197, 253, 0.26) 0%, rgba(219, 234, 254, 0.22) 48%, transparent 74%), linear-gradient(135deg, #FFFFFF 0%, #F1F7FD 55%, #E5EFFB 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 251, 255, 0.99) 100%)",
    cardBorder: "rgba(78, 130, 188, 0.16)",
    textPrimary: "#132236",
    textMuted: "#5E748E",
    buttonGradient:
      "linear-gradient(135deg, #679BD4 0%, #4E82BC 55%, #37679E 100%)",
    buttonText: "#FFFFFF",
    badgeText: "☁ Doux",
    heroTitleFr: "Douceur coton,",
    heroAccentFr: "tendresse au quotidien",
    heroTitleAr: "نعومة القطن،",
    heroAccentAr: "وكل ما يحتاجه طفلك",
    categoryHeadingFr: "L'Univers Bébé",
    categoryHeadingAr: "عالم الأطفال والرضّع",
    spotlightTitleFr: "Essentiels Naissance",
    spotlightSubFr: "Coton bio, layettes confortables & cadeaux de naissance",
    spotlightTitleAr: "مستلزمات المولود",
    spotlightSubAr: "أقمشة قطنية آمنة وهدايا مميّزة للأطفال",
    defaultCategories: [
      { fr: "Layettes & Coton", ar: "ملابس قطنية", icon: "heart" },
      { fr: "Éveil & Jouets", ar: "ألعاب تعليمية", icon: "sparkles" },
      { fr: "Chambre Bébé", ar: "غرفة الطفل", icon: "home" },
      { fr: "Coffrets Naissance", ar: "هدايا ولادة", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(78, 130, 188, 0.36) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #DFECFA 58%, #4E82BC 100%)",
  },
  {
    id: "galerie_ivoire_studio",
    nameFr: "Galerie Ivoire & Noir Mat",
    nameAr: "معرض عاجي وأسود مطفي",
    sectorFr: "Multi-Univers Flagship",
    sectorAr: "متجر شامل وعصري",
    categoryGroup: "bebe_multi",
    inspirationTag: "Flagship Minimal",
    mode: "light",
    pattern: "terrazzo",
    defaultAccent: "#18181B",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(228, 228, 224, 0.34) 0%, transparent 62%), radial-gradient(ellipse 65% 44% at 88% 24%, rgba(212, 212, 208, 0.22) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #F9F9F7 54%, #F2F2EE 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 78% 40%, rgba(208, 208, 202, 0.22) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #F6F6F3 56%, #ECECE7 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(250, 250, 248, 0.99) 100%)",
    cardBorder: "rgba(24, 24, 27, 0.12)",
    textPrimary: "#111113",
    textMuted: "#626269",
    buttonGradient:
      "linear-gradient(135deg, #27272A 0%, #18181B 55%, #09090B 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Sélection",
    heroTitleFr: "Sélection pure,",
    heroAccentFr: "qualité signature",
    heroTitleAr: "اختيارات راقية،",
    heroAccentAr: "وجودة استثنائية",
    categoryHeadingFr: "Nos Rayons",
    categoryHeadingAr: "أقسام المتجر",
    spotlightTitleFr: "Boutique Flagship",
    spotlightSubFr: "Design universel ultra-propre pour sublimer tous vos produits",
    spotlightTitleAr: "متجر عصري متكامل",
    spotlightSubAr: "واجهة راقية ونظيفة تناسب جميع أنواع المنتجات",
    defaultCategories: [
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "sparkles" },
      { fr: "Best-sellers", ar: "الأكثر مبيعاً", icon: "star" },
      { fr: "Promotions", ar: "تخفيضات", icon: "tag" },
      { fr: "Coffrets", ar: "علب وهدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(24, 24, 27, 0.24) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #EAEAE4 58%, #18181B 100%)",
  },

  // =========================================================================
  // COLLECTION ECOMM.DESIGN FLAGSHIP 2026 (12 BACKGROUNDS CHIC & TENDANCE)
  // =========================================================================
  {
    id: "flagship_chrome_alabaster",
    nameFr: "Albâtre & Chrome Flagship",
    nameAr: "مرمر وكروم عصري",
    sectorFr: "Mode Quiet Luxury",
    sectorAr: "أزياء فاخرة وبسيطة",
    categoryGroup: "mode",
    inspirationTag: "Shopify Plus Prestige",
    mode: "light",
    pattern: "linen",
    defaultAccent: "#1F2937",
    pageBg:
      "radial-gradient(ellipse 80% 42% at 20% 0%, rgba(226, 224, 219, 0.48) 0%, transparent 62%), radial-gradient(ellipse 68% 40% at 88% 22%, rgba(214, 211, 204, 0.34) 0%, transparent 65%), linear-gradient(180deg, #FDFCFA 0%, #F7F5F1 55%, #EFECE6 100%)",
    heroBg:
      "radial-gradient(ellipse 65% 70% at 75% 40%, rgba(210, 206, 198, 0.32) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #F5F2EC 58%, #EBE6DC 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(250, 249, 246, 0.99) 100%)",
    cardBorder: "rgba(31, 41, 55, 0.11)",
    textPrimary: "#14161A",
    textMuted: "#686B72",
    buttonGradient:
      "linear-gradient(135deg, #272B33 0%, #14161A 60%, #090A0C 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Prestige",
    heroTitleFr: "Luxe discret,",
    heroAccentFr: "allure intemporelle",
    heroTitleAr: "فخامة هادئة،",
    heroAccentAr: "وأناقة خالدة",
    categoryHeadingFr: "Collection Flagship",
    categoryHeadingAr: "التشكيلة الراقية",
    spotlightTitleFr: "Silhouettes Signature",
    spotlightSubFr: "Coupes architecturales, matières nobles & finitions irréprochables",
    spotlightTitleAr: "تصاميم استثنائية",
    spotlightSubAr: "قصّات عصرية وخامات فاخرة بلمسة هادئة",
    defaultCategories: [
      { fr: "Nouvelle Saison", ar: "الموسم الجديد", icon: "sparkles" },
      { fr: "Essentiels", ar: "أساسيات", icon: "shirt" },
      { fr: "Sacs & Cuir", ar: "حقائب وجلد", icon: "shopping" },
      { fr: "Édition Limitée", ar: "إصدار محدود", icon: "crown" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 30%, rgba(148, 163, 184, 0.25) 0%, transparent 55%), linear-gradient(135deg, #FDFCFA 0%, #E7E2D8 65%, #1F2937 100%)",
  },
  {
    id: "velvet_espresso_couture",
    nameFr: "Espresso Couture & Soie",
    nameAr: "إسبريسو كوتور وحرير",
    sectorFr: "Haute Mode Sombre",
    sectorAr: "موضة داكنة فاخرة",
    categoryGroup: "mode",
    inspirationTag: "Editorial Runway",
    mode: "dark",
    pattern: "silk",
    defaultAccent: "#D9B382",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 16% 0%, rgba(217, 179, 130, 0.16) 0%, transparent 60%), radial-gradient(ellipse 68% 44% at 85% 26%, rgba(112, 74, 48, 0.24) 0%, transparent 65%), linear-gradient(180deg, #16110E 0%, #1F1813 55%, #120E0B 100%)",
    heroBg:
      "radial-gradient(ellipse 64% 70% at 74% 40%, rgba(217, 179, 130, 0.22) 0%, transparent 72%), linear-gradient(135deg, #1E1712 0%, #2B211A 55%, #140F0C 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(38, 29, 23, 0.92) 0%, rgba(24, 18, 14, 0.96) 100%)",
    cardBorder: "rgba(217, 179, 130, 0.18)",
    textPrimary: "#FAF4EC",
    textMuted: "#BCAE9D",
    buttonGradient:
      "linear-gradient(135deg, #E7C89E 0%, #C89B62 60%, #9E733E 100%)",
    buttonText: "#16110E",
    badgeText: "✦ Couture",
    heroTitleFr: "Élégance sombre,",
    heroAccentFr: "signature d'atelier",
    heroTitleAr: "أناقة دافئة،",
    heroAccentAr: "بتوقيع خاص",
    categoryHeadingFr: "Vestiaire Exclusif",
    categoryHeadingAr: "تشكيلة الأزياء",
    spotlightTitleFr: "Pièces de Soirée",
    spotlightSubFr: "Matières fluides, coupes précises & sophistication moderne",
    spotlightTitleAr: "قطع فاخرة للسهرات",
    spotlightSubAr: "خامات راقية وتفاصيل متقنة",
    defaultCategories: [
      { fr: "Robes & Soirée", ar: "فساتين وسهرات", icon: "sparkles" },
      { fr: "Manteaux", ar: "معاطف", icon: "shirt" },
      { fr: "Maroquinerie", ar: "حقائب جلدية", icon: "shopping" },
      { fr: "Accessoires", ar: "إكسسوارات", icon: "gem" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 32%, rgba(217, 179, 130, 0.44) 0%, transparent 55%), linear-gradient(135deg, #16110E 0%, #33251B 62%, #D9B382 100%)",
  },
  {
    id: "silk_blush_atelier",
    nameFr: "Soie Pêche & Verre Givré",
    nameAr: "حرير خوخي وزجاج ناعم",
    sectorFr: "Beauté Clean Girl",
    sectorAr: "تجميل وعناية ناعمة",
    categoryGroup: "beaute",
    inspirationTag: "Rhode / VB Beauty",
    mode: "light",
    pattern: "silk",
    defaultAccent: "#C26D6A",
    pageBg:
      "radial-gradient(ellipse 76% 45% at 14% 0%, rgba(251, 219, 211, 0.55) 0%, transparent 62%), radial-gradient(ellipse 68% 44% at 88% 24%, rgba(246, 227, 222, 0.45) 0%, transparent 64%), linear-gradient(180deg, #FFFDFC 0%, #FDF6F3 55%, #F8ECE8 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 70% at 78% 40%, rgba(235, 172, 162, 0.28) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #FBF0EC 58%, #F4E2DC 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.96) 0%, rgba(253, 248, 246, 0.99) 100%)",
    cardBorder: "rgba(194, 109, 106, 0.16)",
    textPrimary: "#2B1B1B",
    textMuted: "#7E6363",
    buttonGradient:
      "linear-gradient(135deg, #D5837F 0%, #B85D59 60%, #964441 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Glow",
    heroTitleFr: "Éclat soyeux,",
    heroAccentFr: "rituel de beauté pur",
    heroTitleAr: "إشراقة ناعمة،",
    heroAccentAr: "وروتين جمال نقي",
    categoryHeadingFr: "Soins & Maquillage",
    categoryHeadingAr: "العناية والمكياج",
    spotlightTitleFr: "Formules Haute Tolérance",
    spotlightSubFr: "Textures veloutées, finis lumineux & éclat naturel au quotidien",
    spotlightTitleAr: "تركيبات فائقة النعومة",
    spotlightSubAr: "عناية يومية لإشراقة طبيعية وصحية",
    defaultCategories: [
      { fr: "Sérums & Éclat", ar: "سيروم وإشراقة", icon: "sparkles" },
      { fr: "Lèvres & Teint", ar: "شفاه وبشرة", icon: "heart" },
      { fr: "Soins Corps", ar: "عناية بالجسم", icon: "leaf" },
      { fr: "Coffrets Glow", ar: "باقات جمال", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 78% 35%, rgba(194, 109, 106, 0.35) 0%, transparent 55%), linear-gradient(135deg, #FFFDFC 0%, #F7E1DB 60%, #C26D6A 100%)",
  },
  {
    id: "botanic_mist_serum",
    nameFr: "Brume Minérale & Sérum",
    nameAr: "ندى معدني وسيروم نقي",
    sectorFr: "Skincare Clinique",
    sectorAr: "عناية طبية بالبشرة",
    categoryGroup: "beaute",
    inspirationTag: "Clinical Minimal",
    mode: "light",
    pattern: "fluted",
    defaultAccent: "#2A6B62",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 16% 0%, rgba(204, 232, 226, 0.42) 0%, transparent 62%), radial-gradient(ellipse 68% 42% at 86% 24%, rgba(219, 236, 233, 0.36) 0%, transparent 64%), linear-gradient(180deg, #FCFEFD 0%, #F3F8F7 55%, #EBF2F0 100%)",
    heroBg:
      "radial-gradient(ellipse 64% 72% at 76% 42%, rgba(42, 107, 98, 0.16) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #EEF6F4 58%, #E1EFEA 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(246, 251, 249, 0.99) 100%)",
    cardBorder: "rgba(42, 107, 98, 0.15)",
    textPrimary: "#112421",
    textMuted: "#54706B",
    buttonGradient:
      "linear-gradient(135deg, #358076 0%, #246058 60%, #174640 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Pur",
    heroTitleFr: "Science douce,",
    heroAccentFr: "peau visiblement pure",
    heroTitleAr: "عناية علمية،",
    heroAccentAr: "لبشرة نقية وصحية",
    categoryHeadingFr: "Gamme Dermocosmétique",
    categoryHeadingAr: "مجموعة العناية",
    spotlightTitleFr: "Actifs Botaniques Concentrés",
    spotlightSubFr: "Sérums hydratants, crèmes barrières & soins testés",
    spotlightTitleAr: "مكونات طبيعية مركّزة",
    spotlightSubAr: "ترطيب عميق وحماية متكاملة للبشرة",
    defaultCategories: [
      { fr: "Hydratation", ar: "ترطيب", icon: "sparkles" },
      { fr: "Anti-Âge", ar: "مضاد للتجاعيد", icon: "star" },
      { fr: "Nettoyants", ar: "غسول ومنظفات", icon: "leaf" },
      { fr: "Routines", ar: "روتين كامل", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 35%, rgba(42, 107, 98, 0.34) 0%, transparent 55%), linear-gradient(135deg, #FCFEFD 0%, #D9ECE7 62%, #2A6B62 100%)",
  },
  {
    id: "saffron_oud_palace",
    nameFr: "Safran Noir & Cuivre Brossé",
    nameAr: "زعفران أسود ونحاس فاخر",
    sectorFr: "Haute Parfumerie Niche",
    sectorAr: "عطور نيش وعود فاخر",
    categoryGroup: "parfum",
    inspirationTag: "Niche Fragrance Flagship",
    mode: "dark",
    pattern: "fluted",
    defaultAccent: "#D9914A",
    pageBg:
      "radial-gradient(ellipse 74% 46% at 18% 0%, rgba(217, 145, 74, 0.2) 0%, transparent 60%), radial-gradient(ellipse 68% 42% at 86% 24%, rgba(138, 66, 26, 0.24) 0%, transparent 64%), linear-gradient(180deg, #100C0A 0%, #19120E 55%, #0D0907 100%)",
    heroBg:
      "radial-gradient(ellipse 60% 72% at 75% 42%, rgba(217, 145, 74, 0.25) 0%, transparent 72%), linear-gradient(135deg, #19110D 0%, #281B13 55%, #110B08 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(35, 24, 18, 0.93) 0%, rgba(20, 14, 10, 0.97) 100%)",
    cardBorder: "rgba(217, 145, 74, 0.22)",
    textPrimary: "#FDF5EC",
    textMuted: "#C4AE9A",
    buttonGradient:
      "linear-gradient(135deg, #EBA760 0%, #CC7F37 58%, #9C5A1E 100%)",
    buttonText: "#120B07",
    badgeText: "✦ Extrait",
    heroTitleFr: "Sillage rare,",
    heroAccentFr: "notes de safran & oud",
    heroTitleAr: "عبق نادر،",
    heroAccentAr: "من الزعفران والعود",
    categoryHeadingFr: "Extraits de Parfum",
    categoryHeadingAr: "مجموعة العطور الفاخرة",
    spotlightTitleFr: "Collection Privée",
    spotlightSubFr: "Tenue longue durée, flacons d'exception & essences orientales",
    spotlightTitleAr: "المجموعة الخاصة",
    spotlightSubAr: "ثبات عالٍ وتركيبات عطرية شرقية وغربية",
    defaultCategories: [
      { fr: "Extraits & Oud", ar: "عود ومركزات", icon: "crown" },
      { fr: "Parfums Homme", ar: "عطور رجالية", icon: "flame" },
      { fr: "Parfums Femme", ar: "عطور نسائية", icon: "sparkles" },
      { fr: "Coffrets Luxe", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(217, 145, 74, 0.48) 0%, transparent 55%), linear-gradient(135deg, #100C0A 0%, #301E13 62%, #D9914A 100%)",
  },
  {
    id: "obsidian_platinum_vault",
    nameFr: "Coffre Platine & Obsidienne",
    nameAr: "بلاتين وأوبسيديان فاخر",
    sectorFr: "Haute Joaillerie & Montres",
    sectorAr: "مجوهرات وساعات فاخرة",
    categoryGroup: "bijoux",
    inspirationTag: "Swiss Horology",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#D4DCE8",
    pageBg:
      "radial-gradient(ellipse 75% 46% at 15% 0%, rgba(212, 220, 232, 0.14) 0%, transparent 60%), radial-gradient(ellipse 68% 42% at 86% 24%, rgba(100, 116, 139, 0.18) 0%, transparent 65%), linear-gradient(180deg, #0B0D12 0%, #12161F 55%, #090B10 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 72% at 76% 42%, rgba(212, 220, 232, 0.16) 0%, transparent 72%), linear-gradient(135deg, #11151E 0%, #1C2230 55%, #0A0D13 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(25, 30, 42, 0.92) 0%, rgba(15, 18, 26, 0.96) 100%)",
    cardBorder: "rgba(212, 220, 232, 0.18)",
    textPrimary: "#F8FAFC",
    textMuted: "#9BA7BA",
    buttonGradient:
      "linear-gradient(135deg, #F1F5F9 0%, #CBD5E1 60%, #94A3B8 100%)",
    buttonText: "#0B0D12",
    badgeText: "✦ Platine",
    heroTitleFr: "Précision pure,",
    heroAccentFr: "éclat d'horlogerie",
    heroTitleAr: "دقّة وفخامة،",
    heroAccentAr: "في كل قطعة ومينا",
    categoryHeadingFr: "Haute Horlogerie & Bijoux",
    categoryHeadingAr: "الساعات والمجوهرات",
    spotlightTitleFr: "Pièces Certifiées",
    spotlightSubFr: "Acier brossé, pierres taillées & coffrets de présentation",
    spotlightTitleAr: "قطع فاخرة ومضمونة",
    spotlightSubAr: "تشطيب متقن وعلب تقديم أنيقة",
    defaultCategories: [
      { fr: "Montres", ar: "ساعات", icon: "watch" },
      { fr: "Bagues & Alliances", ar: "خواتم", icon: "gem" },
      { fr: "Colliers", ar: "قلائد", icon: "sparkles" },
      { fr: "Coffrets", ar: "علب هدايا", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(212, 220, 232, 0.36) 0%, transparent 55%), linear-gradient(135deg, #0B0D12 0%, #1F2636 62%, #CBD5E1 100%)",
  },
  {
    id: "pearl_champagne_atelier",
    nameFr: "Perle Champagne & Or Fin",
    nameAr: "لؤلؤ شامبانيا وذهب ناعم",
    sectorFr: "Joaillerie Lumineuse",
    sectorAr: "مجوهرات ناعمة وراقية",
    categoryGroup: "bijoux",
    inspirationTag: "Parisian Jewelry",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#B89047",
    pageBg:
      "radial-gradient(ellipse 76% 45% at 14% 0%, rgba(243, 224, 184, 0.36) 0%, transparent 62%), radial-gradient(ellipse 68% 42% at 88% 24%, rgba(235, 224, 206, 0.34) 0%, transparent 64%), linear-gradient(180deg, #FFFDF9 0%, #FAF5EC 55%, #F2E9DB 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 70% at 76% 42%, rgba(184, 144, 71, 0.2) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #F8F1E3 58%, #EFE4CE 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.97) 0%, rgba(252, 248, 241, 0.99) 100%)",
    cardBorder: "rgba(184, 144, 71, 0.2)",
    textPrimary: "#1D170E",
    textMuted: "#746552",
    buttonGradient:
      "linear-gradient(135deg, #D1AC64 0%, #B4893D 60%, #8F6A28 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Or Fin",
    heroTitleFr: "Éclat délicat,",
    heroAccentFr: "bijoux de lumière",
    heroTitleAr: "بريق ناعم،",
    heroAccentAr: "ومجوهرات تزيدك تألقاً",
    categoryHeadingFr: "Atelier Joaillerie",
    categoryHeadingAr: "تشكيلة المجوهرات",
    spotlightTitleFr: "Créations Plaqué Or & Argent",
    spotlightSubFr: "Pièces fines résistantes à l'eau, livrées dans leur écrin",
    spotlightTitleAr: "تصاميم مقاومة للماء",
    spotlightSubAr: "قطع أنيقة تصل في علبة هدايا فاخرة",
    defaultCategories: [
      { fr: "Colliers Fins", ar: "سلاسل ناعمة", icon: "gem" },
      { fr: "Bracelets", ar: "أساور", icon: "sparkles" },
      { fr: "Boucles", ar: "أقراط", icon: "star" },
      { fr: "Parures", ar: "أطقم كاملة", icon: "crown" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 32%, rgba(184, 144, 71, 0.36) 0%, transparent 55%), linear-gradient(135deg, #FFFDF9 0%, #F1E3C8 62%, #B89047 100%)",
  },
  {
    id: "kyoto_cedar_linen",
    nameFr: "Cèdre Kyoto & Lin Brut",
    nameAr: "خشب كيوتو وكتّان طبيعي",
    sectorFr: "Maison Japandi & Céramique",
    sectorAr: "ديكور هادئ وخشب طبيعي",
    categoryGroup: "maison_deco",
    inspirationTag: "Japandi Architecture",
    mode: "light",
    pattern: "linen",
    defaultAccent: "#6E553B",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(226, 214, 194, 0.44) 0%, transparent 62%), radial-gradient(ellipse 68% 42% at 88% 24%, rgba(212, 198, 176, 0.36) 0%, transparent 64%), linear-gradient(180deg, #FAF8F3 0%, #F2EDE4 55%, #E8E0D3 100%)",
    heroBg:
      "radial-gradient(ellipse 64% 70% at 76% 42%, rgba(110, 85, 59, 0.16) 0%, transparent 72%), linear-gradient(135deg, #FCFBF7 0%, #EFE8DB 58%, #E4D9C7 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 254, 251, 0.96) 0%, rgba(248, 244, 237, 0.99) 100%)",
    cardBorder: "rgba(110, 85, 59, 0.16)",
    textPrimary: "#231B13",
    textMuted: "#6F6254",
    buttonGradient:
      "linear-gradient(135deg, #83674A 0%, #684F36 60%, #4E3A26 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Zen",
    heroTitleFr: "Harmonie calme,",
    heroAccentFr: "objets faits pour durer",
    heroTitleAr: "هدوء وأناقة،",
    heroAccentAr: "لمسات طبيعية لمنزلك",
    categoryHeadingFr: "Maison & Objets",
    categoryHeadingAr: "ديكور وأثاث منزلي",
    spotlightTitleFr: "Art de Vivre Naturel",
    spotlightSubFr: "Céramique artisanale, bois noble & textiles en lin lavé",
    spotlightTitleAr: "فن العيش الطبيعي",
    spotlightSubAr: "خزف يدوي وخشب طبيعي ومنسوجات راقية",
    defaultCategories: [
      { fr: "Céramique", ar: "خزف وفخار", icon: "home" },
      { fr: "Luminaires", ar: "إضاءة ومصابيح", icon: "sparkles" },
      { fr: "Textiles Lin", ar: "منسوجات وكتان", icon: "heart" },
      { fr: "Bougies", ar: "شموع معطرة", icon: "flame" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 35%, rgba(110, 85, 59, 0.34) 0%, transparent 55%), linear-gradient(135deg, #FAF8F3 0%, #E4D9C7 62%, #6E553B 100%)",
  },
  {
    id: "terracotta_plaster_villa",
    nameFr: "Stuc Terracotta & Calcaire",
    nameAr: "تراكوتا وحجر متوسطي",
    sectorFr: "Déco & Artisanat Villa",
    sectorAr: "ديكور وصناعة تقليدية",
    categoryGroup: "maison_deco",
    inspirationTag: "Mediterranean Villa",
    mode: "light",
    pattern: "travertine",
    defaultAccent: "#B65434",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(235, 185, 158, 0.42) 0%, transparent 62%), radial-gradient(ellipse 66% 42% at 88% 24%, rgba(232, 204, 182, 0.38) 0%, transparent 64%), linear-gradient(180deg, #FDF9F5 0%, #F7EDE4 55%, #EFE0D2 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 70% at 76% 42%, rgba(182, 84, 52, 0.2) 0%, transparent 72%), linear-gradient(135deg, #FFFBF7 0%, #F4E4D6 58%, #E9D3C0 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 253, 250, 0.96) 0%, rgba(250, 243, 236, 0.99) 100%)",
    cardBorder: "rgba(182, 84, 52, 0.17)",
    textPrimary: "#2A1811",
    textMuted: "#7E5D4F",
    buttonGradient:
      "linear-gradient(135deg, #CA6745 0%, #AE4E2E 60%, #8C3B20 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Soleil",
    heroTitleFr: "Chaleur solaire,",
    heroAccentFr: "savoir-faire méditerranéen",
    heroTitleAr: "دفء الشمس،",
    heroAccentAr: "وأصالة الديكور المتوسطي",
    categoryHeadingFr: "Pièces Artisanales",
    categoryHeadingAr: "قطع ديكور وحرف",
    spotlightTitleFr: "Collection Villa d'Été",
    spotlightSubFr: "Terre cuite, fibres naturelles & créations uniques faites main",
    spotlightTitleAr: "تشكيلة الصيف والبيت",
    spotlightSubAr: "فخار وقطع يدوية أصيلة تضيف روحاً لمنزلك",
    defaultCategories: [
      { fr: "Poterie & Vases", ar: "فخار ومزهريات", icon: "home" },
      { fr: "Tapis & Osier", ar: "زرابي وسعف", icon: "sparkles" },
      { fr: "Art de Table", ar: "أواني التقديم", icon: "coffee" },
      { fr: "Cadeaux Déco", ar: "هدايا ديكور", icon: "gift" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(182, 84, 52, 0.4) 0%, transparent 55%), linear-gradient(135deg, #FDF9F5 0%, #ECCEB8 62%, #B65434 100%)",
  },
  {
    id: "carbon_cobalt_headless",
    nameFr: "Carbone & Cobalt Headless",
    nameAr: "كربون وأزرق تقني حديث",
    sectorFr: "High-Tech & Audio Pro",
    sectorAr: "تقنية وصوتيات حديثة",
    categoryGroup: "tech_street",
    inspirationTag: "Headless Flagship Tech",
    mode: "dark",
    pattern: "atelier",
    defaultAccent: "#3B82F6",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 18% 0%, rgba(59, 130, 246, 0.2) 0%, transparent 60%), radial-gradient(ellipse 68% 42% at 86% 24%, rgba(37, 99, 235, 0.16) 0%, transparent 65%), linear-gradient(180deg, #090C14 0%, #0F1422 55%, #070A10 100%)",
    heroBg:
      "radial-gradient(ellipse 64% 70% at 76% 42%, rgba(59, 130, 246, 0.24) 0%, transparent 72%), linear-gradient(135deg, #0D1220 0%, #151E34 55%, #080B12 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(20, 27, 45, 0.92) 0%, rgba(12, 16, 28, 0.97) 100%)",
    cardBorder: "rgba(59, 130, 246, 0.22)",
    textPrimary: "#F8FAFC",
    textMuted: "#94A3B8",
    buttonGradient:
      "linear-gradient(135deg, #60A5FA 0%, #2563EB 60%, #1D4ED8 100%)",
    buttonText: "#FFFFFF",
    badgeText: "⚡ Pro",
    heroTitleFr: "Design futuriste,",
    heroAccentFr: "performance sans limite",
    heroTitleAr: "تصميم مستقبلي،",
    heroAccentAr: "وأداء فائق الدقة",
    categoryHeadingFr: "Équipements & Tech",
    categoryHeadingAr: "أجهزة وإكسسوارات تقنية",
    spotlightTitleFr: "Édition Studio Hardware",
    spotlightSubFr: "Audio haute fidélité, accessoires mobiles & objets connectés",
    spotlightTitleAr: "إصدار تقني متطور",
    spotlightSubAr: "أحدث السماعات والأجهزة الذكية بضمان كامل",
    defaultCategories: [
      { fr: "Audio & Casques", ar: "سماعات وصوت", icon: "smartphone" },
      { fr: "Smartwatches", ar: "ساعات ذكية", icon: "watch" },
      { fr: "Setup & Bureau", ar: "مكتب وجيمنج", icon: "flame" },
      { fr: "Accessoires", ar: "إكسسوارات", icon: "tag" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(59, 130, 246, 0.48) 0%, transparent 55%), linear-gradient(135deg, #090C14 0%, #172544 62%, #3B82F6 100%)",
  },
  {
    id: "titanium_silver_grid",
    nameFr: "Titane Argent & Grille Pro",
    nameAr: "تيتانيوم فضي وعصري",
    sectorFr: "Tech Minimal & Sneakers",
    sectorAr: "تقنية وحذاء رياضي",
    categoryGroup: "tech_street",
    inspirationTag: "Apple / Nothing Light",
    mode: "light",
    pattern: "atelier",
    defaultAccent: "#0F172A",
    pageBg:
      "radial-gradient(ellipse 75% 44% at 15% 0%, rgba(203, 213, 225, 0.42) 0%, transparent 62%), radial-gradient(ellipse 68% 42% at 88% 24%, rgba(226, 232, 240, 0.48) 0%, transparent 64%), linear-gradient(180deg, #FFFFFF 0%, #F4F6F9 55%, #E9EEF4 100%)",
    heroBg:
      "radial-gradient(ellipse 64% 70% at 76% 42%, rgba(148, 163, 184, 0.22) 0%, transparent 72%), linear-gradient(135deg, #FFFFFF 0%, #EFF3F8 58%, #E2E8F0 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.98) 0%, rgba(246, 248, 251, 0.99) 100%)",
    cardBorder: "rgba(15, 23, 42, 0.12)",
    textPrimary: "#0F172A",
    textMuted: "#5B677B",
    buttonGradient:
      "linear-gradient(135deg, #1E293B 0%, #0F172A 60%, #020617 100%)",
    buttonText: "#FFFFFF",
    badgeText: "✦ Studio",
    heroTitleFr: "Ingénierie pure,",
    heroAccentFr: "style ultra-précis",
    heroTitleAr: "تصميم نقي،",
    heroAccentAr: "وأداء يومي متطور",
    categoryHeadingFr: "Drops & Nouveautés",
    categoryHeadingAr: "أحدث الإصدارات",
    spotlightTitleFr: "Sélection Titane",
    spotlightSubFr: "Esthétique industrielle épurée pour tech, sneakers & lifestyle",
    spotlightTitleAr: "تشكيلة تيتانيوم العصرية",
    spotlightSubAr: "أسلوب صناعي نظيف للمنتجات التقنية والرياضية",
    defaultCategories: [
      { fr: "Nouveautés", ar: "وصل حديثاً", icon: "sparkles" },
      { fr: "Sneakers", ar: "أحذية رياضية", icon: "flame" },
      { fr: "Gadgets", ar: "أجهزة ذكية", icon: "smartphone" },
      { fr: "Offres Flash", ar: "عروض خاصة", icon: "tag" },
    ],
    previewGradient:
      "radial-gradient(circle at 76% 32%, rgba(15, 23, 42, 0.26) 0%, transparent 55%), linear-gradient(135deg, #FFFFFF 0%, #DDE4EE 62%, #0F172A 100%)",
  },
  {
    id: "cacao_truffle_maison",
    nameFr: "Truffe Cacao & Crème Dorée",
    nameAr: "كاكاو فاخر وكريمة ذهبية",
    sectorFr: "Chocolaterie & Café Fin",
    sectorAr: "شوكولاتة وحلويات فاخرة",
    categoryGroup: "bio_gourmet",
    inspirationTag: "Artisan Chocolatier",
    mode: "dark",
    pattern: "travertine",
    defaultAccent: "#E2B26B",
    pageBg:
      "radial-gradient(ellipse 75% 45% at 16% 0%, rgba(226, 178, 107, 0.18) 0%, transparent 60%), radial-gradient(ellipse 68% 42% at 86% 24%, rgba(120, 68, 36, 0.26) 0%, transparent 64%), linear-gradient(180deg, #170F0B 0%, #231610 55%, #130C08 100%)",
    heroBg:
      "radial-gradient(ellipse 62% 70% at 76% 42%, rgba(226, 178, 107, 0.24) 0%, transparent 72%), linear-gradient(135deg, #21150F 0%, #322017 55%, #170F0B 100%)",
    cardBg:
      "linear-gradient(180deg, rgba(44, 29, 21, 0.93) 0%, rgba(27, 17, 12, 0.97) 100%)",
    cardBorder: "rgba(226, 178, 107, 0.22)",
    textPrimary: "#FDF6EC",
    textMuted: "#C7B299",
    buttonGradient:
      "linear-gradient(135deg, #EFC582 0%, #D49E4F 60%, #A9762C 100%)",
    buttonText: "#170F0B",
    badgeText: "✦ Gourmet",
    heroTitleFr: "Saveurs d'atelier,",
    heroAccentFr: "plaisirs gourmands",
    heroTitleAr: "نكهات فاخرة،",
    heroAccentAr: "وصناعة يدوية مميّزة",
    categoryHeadingFr: "Maison Gourmande",
    categoryHeadingAr: "تشكيلة الحلويات والقهوة",
    spotlightTitleFr: "Coffrets Dégustation",
    spotlightSubFr: "Chocolats fins, café torréfié, miel pur & pâtisserie artisanale",
    spotlightTitleAr: "علب تذوق وهدايا",
    spotlightSubAr: "شوكولاتة فاخرة، قهوة محمصة وعسل طبيعي 100%",
    defaultCategories: [
      { fr: "Chocolats", ar: "شوكولاتة", icon: "gift" },
      { fr: "Café & Thé", ar: "قهوة وشاي", icon: "coffee" },
      { fr: "Miel & Bio", ar: "عسل وطبيعي", icon: "leaf" },
      { fr: "Coffrets", ar: "علب فاخرة", icon: "crown" },
    ],
    previewGradient:
      "radial-gradient(circle at 75% 32%, rgba(226, 178, 107, 0.46) 0%, transparent 55%), linear-gradient(135deg, #170F0B 0%, #3A2418 62%, #E2B26B 100%)",
  },
  {
    id: "area_modular_white",
    nameFr: "AREA Studio Modulaire",
    nameAr: "استوديو AREA أبيض عصري",
    sectorFr: "Streetwear, Sneakers & Accessoires",
    sectorAr: "سنيكرز، أزياء وإكسسوارات عصرية",
    categoryGroup: "tech_street",
    inspirationTag: "AREA Modular",
    mode: "light",
    pattern: "atelier",
    defaultAccent: "#0A0A0A",
    pageBg:
      "linear-gradient(180deg, #F1F1F0 0%, #EFEFEE 55%, #EBEBEA 100%)",
    heroBg:
      "linear-gradient(135deg, #FFFFFF 0%, #FAFAFA 60%, #F4F4F3 100%)",
    cardBg: "#FFFFFF",
    cardBorder: "rgba(15, 23, 42, 0.16)",
    textPrimary: "#0A0A0A",
    textMuted: "#66666A",
    buttonGradient:
      "linear-gradient(135deg, #18181B 0%, #0A0A0A 60%, #000000 100%)",
    buttonText: "#FFFFFF",
    badgeText: "★ Best Choice",
    heroTitleFr: "Collection AREA,",
    heroAccentFr: "design net & intemporel",
    heroTitleAr: "تشكيلة AREA،",
    heroAccentAr: "تصميم عصري ونظيف",
    categoryHeadingFr: "AMAZING COLLECTION",
    categoryHeadingAr: "تشكيلة مختارة",
    spotlightTitleFr: "Sélection Street & Lifestyle",
    spotlightSubFr: "Sneakers, casquettes, montres, lunettes & essentiels quotidiens",
    spotlightTitleAr: "أحذية، ساعات وإكسسوارات",
    spotlightSubAr: "تشكيلة عصرية مرتّبة بعناية لأسلوبك اليومي",
    defaultCategories: [
      { fr: "Sneakers", ar: "أحذية رياضية", icon: "flame" },
      { fr: "Casquettes", ar: "قبعات", icon: "star" },
      { fr: "T-Shirts", ar: "تي شيرت", icon: "shirt" },
      { fr: "Montres", ar: "ساعات", icon: "watch" },
      { fr: "Sacs", ar: "حقائب", icon: "shopping" },
    ],
    previewGradient:
      "radial-gradient(circle at 80% 30%, rgba(37, 99, 235, 0.28) 0%, transparent 50%), linear-gradient(135deg, #FFFFFF 0%, #EDEDEC 62%, #0A0A0A 100%)",
  },
];

const UNIVERSE_CATEGORY_MAP: Record<string, StoreBackgroundCategoryId> = {
  parfum_oud_luxe: "parfum",
  bordeaux_velours_royal: "parfum",
  byredo_smoke_ivory: "parfum",
  oud_ambre_nuit: "parfum",
  santal_creme_fluted: "parfum",
  velours_nuit_encens: "parfum",
  saffron_oud_palace: "parfum",

  cosmetique_beaute_rose: "beaute",
  lavande_soie_paris: "beaute",
  aesop_alabaster_clay: "beaute",
  glossier_peony_cloud: "beaute",
  perle_nacre_glass: "beaute",
  figue_velours_skincare: "beaute",
  silk_blush_atelier: "beaute",
  botanic_mist_serum: "beaute",

  mode_haute_couture: "mode",
  sable_sahara_dune: "mode",
  kinfolk_linen_stone: "mode",
  runway_graphite_noir: "mode",
  cachemire_avoine_paris: "mode",
  ardoise_londres_editorial: "mode",
  flagship_chrome_alabaster: "mode",
  velvet_espresso_couture: "mode",

  bijoux_horlogerie: "bijoux",
  marbre_blanc_or: "bijoux",
  emeraude_velours_joaillerie: "bijoux",
  onyx_or_rose_joaillerie: "bijoux",
  quartz_champagne_galerie: "bijoux",
  obsidian_platinum_vault: "bijoux",
  pearl_champagne_atelier: "bijoux",

  artisanat_medina: "maison_deco",
  maison_mobilier_clair: "maison_deco",
  bleu_mediterranee_sidibou: "maison_deco",
  travertin_arch_studio: "maison_deco",
  argile_sable_terrazzo: "maison_deco",
  noyer_architecte_dark: "maison_deco",
  kyoto_cedar_linen: "maison_deco",
  terracotta_plaster_villa: "maison_deco",

  hightech_gaming: "tech_street",
  streetwear_sneakers: "tech_street",
  titanium_studio_light: "tech_street",
  obsidian_emerald_tech: "tech_street",
  beton_suisse_minimal: "tech_street",
  carbon_cobalt_headless: "tech_street",
  titanium_silver_grid: "tech_street",
  area_modular_white: "tech_street",

  bio_nature_olive: "bio_gourmet",
  patisserie_gourmet: "bio_gourmet",
  matcha_ceramique_atelier: "bio_gourmet",
  espresso_roast_atelier: "bio_gourmet",
  miel_figuier_terroir: "bio_gourmet",
  cacao_truffle_maison: "bio_gourmet",

  enfants_jouets_pastel: "bebe_multi",
  minimal_porcelaine: "bebe_multi",
  noir_platine_minimal: "bebe_multi",
  coton_ciel_nuage: "bebe_multi",
  galerie_ivoire_studio: "bebe_multi",
};

export function getUniverseCategoryGroup(
  universeId?: string | null
): StoreBackgroundCategoryId {
  if (!universeId) return "parfum";
  return UNIVERSE_CATEGORY_MAP[universeId] || "bebe_multi";
}

export function getUniversesByCategory(
  categoryId: StoreBackgroundCategoryId | "all"
): StoreUniversePreset[] {
  if (categoryId === "all") return STORE_UNIVERSE_PRESETS;
  return STORE_UNIVERSE_PRESETS.filter(
    (u) => (u.categoryGroup || getUniverseCategoryGroup(u.id)) === categoryId
  );
}

export function getStoreUniverse(
  universeId?: string | null,
  storeName?: string,
  primaryColor?: string
): StoreUniversePreset {
  if (universeId) {
    const found = STORE_UNIVERSE_PRESETS.find((u) => u.id === universeId);
    if (found) return found;
  }
  const lower = (storeName || "").toLowerCase();
  if (
    lower.includes("parfum") ||
    lower.includes("oud") ||
    lower.includes("scent") ||
    lower.includes("dali")
  ) {
    return STORE_UNIVERSE_PRESETS[0]; // Noir & Or Impérial (Parfumerie)
  }
  if (
    lower.includes("beaut") ||
    lower.includes("cosm") ||
    lower.includes("skin") ||
    lower.includes("glow")
  ) {
    return STORE_UNIVERSE_PRESETS[1];
  }
  if (
    lower.includes("mode") ||
    lower.includes("abaya") ||
    lower.includes("dress") ||
    lower.includes("couture")
  ) {
    return STORE_UNIVERSE_PRESETS[2];
  }
  if (lower.includes("bijou") || lower.includes("montre") || lower.includes("gold")) {
    return STORE_UNIVERSE_PRESETS[3];
  }
  if (lower.includes("artisan") || lower.includes("aschi") || lower.includes("medina")) {
    return STORE_UNIVERSE_PRESETS[4];
  }
  if (lower.includes("tech") || lower.includes("phone") || lower.includes("gaming")) {
    return STORE_UNIVERSE_PRESETS[5];
  }
  if (lower.includes("bio") || lower.includes("nature") || lower.includes("olive")) {
    return STORE_UNIVERSE_PRESETS[6];
  }
  if (primaryColor === "#D4AF37" || primaryColor === "#18181B") {
    return STORE_UNIVERSE_PRESETS[0];
  }
  return STORE_UNIVERSE_PRESETS[0];
}

export const DEFAULT_WHATSAPP_TEMPLATE = `Bonjour {store_name} 👋
Nouvelle commande #{order_number}

📦 Produits :
{items}

💰 Sous-total : {subtotal}
🚚 Livraison ({governorate}) : {delivery_fee}
{discount_line}✅ Total à payer : {total}

👤 Client : {customer_name}
📞 Tél : {customer_phone}
📍 Adresse : {address}, {governorate}
{note_line}`;

export const CATEGORY_ICON_OPTIONS: {
  id: string;
  labelFr: string;
  labelAr: string;
}[] = [
  { id: "sparkles", labelFr: "Étoiles / Nouveau", labelAr: "نجوم / جديد" },
  { id: "crown", labelFr: "Couronne / Prestige", labelAr: "تاج / فاخر" },
  { id: "gem", labelFr: "Diamant / Luxe", labelAr: "جوهرة / ألماس" },
  { id: "flame", labelFr: "Flamme / Tendance", labelAr: "شعلة / ترند" },
  { id: "gift", labelFr: "Cadeau / Coffret", labelAr: "هدية / علبة" },
  { id: "heart", labelFr: "Cœur / Beauté", labelAr: "قلب / تجميل" },
  { id: "shopping", labelFr: "Sac Shopping / Mode", labelAr: "حقيبة تسوق" },
  { id: "watch", labelFr: "Montre / Accessoire", labelAr: "ساعة / إكسسوار" },
  { id: "shirt", labelFr: "Vêtement / Dressing", labelAr: "ملابس / أزياء" },
  { id: "coffee", labelFr: "Café / Gourmand", labelAr: "قهوة / حلويات" },
  { id: "smartphone", labelFr: "High-Tech / Mobile", labelAr: "هاتف / تقنية" },
  { id: "home", labelFr: "Maison / Déco", labelAr: "منزل / ديكور" },
  { id: "baby", labelFr: "Bébé / Enfant", labelAr: "طفل / رضيع" },
  { id: "leaf", labelFr: "Bio / Naturel", labelAr: "طبيعي / عضوي" },
  { id: "star", labelFr: "Favori / Best-seller", labelAr: "مفضل / الأكثر مبيعاً" },
  { id: "tag", labelFr: "Promotion / Soldes", labelAr: "تخفيضات / عروض" },
];

export const PRODUCT_BADGE_PRESETS: {
  id: string;
  fr: string;
  ar: string;
  bg: string;
  text: string;
}[] = [
  {
    id: "bestseller",
    fr: "★ Bestseller",
    ar: "★ الأكثر مبيعاً",
    bg: "linear-gradient(135deg, #E5C878 0%, #B88928 100%)",
    text: "#140F07",
  },
  {
    id: "new",
    fr: "Nouveau",
    ar: "جديد",
    bg: "linear-gradient(135deg, #38BDF8 0%, #2563EB 100%)",
    text: "#FFFFFF",
  },
  {
    id: "hot",
    fr: "🔥 Meilleure vente",
    ar: "🔥 طلب عالي",
    bg: "linear-gradient(135deg, #F43F5E 0%, #BE123C 100%)",
    text: "#FFFFFF",
  },
  {
    id: "promo",
    fr: "Promo",
    ar: "عرض خاص",
    bg: "linear-gradient(135deg, #A855F7 0%, #6D28D9 100%)",
    text: "#FFFFFF",
  },
  {
    id: "limited",
    fr: "💎 Édition Limitée",
    ar: "💎 إصدار محدود",
    bg: "linear-gradient(135deg, #1E293B 0%, #0F172A 100%)",
    text: "#F8FAFC",
  },
  {
    id: "handmade",
    fr: "✨ Fait Main",
    ar: "✨ صنع يدوي",
    bg: "linear-gradient(135deg, #F59E0B 0%, #B45309 100%)",
    text: "#FFFFFF",
  },
  {
    id: "bio",
    fr: "🌿 100% Naturel",
    ar: "🌿 طبيعي 100%",
    bg: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
    text: "#FFFFFF",
  },
];

export const DEFAULT_TRUST_PILLARS: StoreTrustPillar[] = [
  {
    id: "pillar-delivery",
    icon: "truck",
    title_fr: "Livraison rapide",
    title_ar: "توصيل سريع",
    sub_fr: "Partout en Tunisie (24 gouvernorats)",
    sub_ar: "كامل تراب الجمهورية (24 ولاية)",
  },
  {
    id: "pillar-cod",
    icon: "shield",
    title_fr: "Paiement sécurisé",
    title_ar: "دفع آمن",
    sub_fr: "En espèces à la livraison",
    sub_ar: "نقداً عند الاستلام",
  },
  {
    id: "pillar-support",
    icon: "headphones",
    title_fr: "Service client",
    title_ar: "خدمة الحرفاء",
    sub_fr: "À votre écoute sur WhatsApp",
    sub_ar: "في استماعكم عبر واتساب",
  },
  {
    id: "pillar-quality",
    icon: "gem",
    title_fr: "Qualité garantie",
    title_ar: "جودة مضمونة",
    sub_fr: "Produits vérifiés & authentiques",
    sub_ar: "منتجات أصلية ومفحوصة",
  },
];

export const DEFAULT_STORE_TESTIMONIALS: StoreTestimonial[] = [
  {
    id: "rev-1",
    customer_name: "Amira B.",
    city: "Tunis",
    rating: 5,
    comment_fr:
      "Qualité exceptionnelle et livraison reçue en 24h ! Le packaging est magnifique, je recommande à 100%.",
    comment_ar: "جودة رائعة والتوصيل وصلني في 24 ساعة! التغليف أنيق جداً، أنصح بالتعامل معهم.",
    product_name: "Commande vérifiée",
  },
  {
    id: "rev-2",
    customer_name: "Mehdi K.",
    city: "Sousse",
    rating: 5,
    comment_fr:
      "Service client très réactif sur WhatsApp et produit conforme aux photos. Paiement à la livraison très pratique.",
    comment_ar: "خدمة حرفاء ممتازة على واتساب والمنتج مطابق للصور تماماً.",
    product_name: "Commande vérifiée",
  },
  {
    id: "rev-3",
    customer_name: "Yasmine T.",
    city: "Sfax",
    rating: 5,
    comment_fr:
      "C'est déjà ma deuxième commande dans cette boutique, toujours aussi satisfaite de la qualité !",
    comment_ar: "ثاني طلب لي من هذا المتجر، دائماً في القمة من حيث الجودة والمعاملة.",
    product_name: "Cliente fidèle",
  },
];

export const DEFAULT_STORE_FAQS: StoreFaqItem[] = [
  {
    id: "faq-1",
    question_fr: "Quels sont les délais et frais de livraison ?",
    question_ar: "ما هي مدة وتكلفة التوصيل؟",
    answer_fr:
      "Nous livrons dans les 24 gouvernorats de Tunisie sous 24h à 72h directement à votre adresse.",
    answer_ar: "نوفر التوصيل لجميع ولايات تونس الـ 24 في غضون 24 إلى 72 ساعة لباب المنزل.",
  },
  {
    id: "faq-2",
    question_fr: "Comment s'effectue le paiement ?",
    question_ar: "كيف يتم الدفع؟",
    answer_fr:
      "Le paiement se fait 100% en espèces à la livraison après vérification de votre colis.",
    answer_ar: "الدفع نقداً عند الاستلام بعد استلام الطرد الخاص بك.",
  },
  {
    id: "faq-3",
    question_fr: "Puis-je échanger un article ?",
    question_ar: "هل يمكنني استبدال المنتج؟",
    answer_fr:
      "Oui, contactez-nous directement sur WhatsApp sous 48h après réception pour tout échange.",
    answer_ar: "نعم، يمكنك التواصل معنا مباشرة عبر واتساب خلال 48 ساعة من الاستلام.",
  },
];

export interface StoreDesignStylePreset {
  id: StoreDesignStyle;
  nameFr: string;
  nameAr: string;
  taglineFr: string;
  taglineAr: string;
  categoriesFr: string;
  categoriesAr: string;
  defaultHeroLayout: "split" | "centered" | "compact";
  recommendedUniverses: string[];
  /** Architectural surface polish treatment applied across cards & hero */
  surfaceTreatment: "default" | "glass" | "bordered" | "gilded" | "dashed";
  /** Visual architecture Tailwind token classes applied to the live storefront */
  brandFontClass: string;
  heroTitleClass: string;
  heroCtaClass: string;
  heroFrameClass: string;
  heroImgClass: string;
  heroRingClass: string;
  trustCapsuleClass: string;
  catChipClass: string;
  cardRadiusClass: string;
  cardImgClass: string;
  cardTitleClass: string;
  cardCtaClass: string;
  badgeShapeClass: string;
}

export const STORE_DESIGN_STYLES: StoreDesignStylePreset[] = [
  {
    id: "luxe_maison",
    nameFr: "Maison de Luxe",
    nameAr: "دار فخامة راقية",
    taglineFr: "Éditorial serif, vitrine dorée & cartes portrait",
    taglineAr: "تصميم فاخر، خطوط كلاسيكية وعرض مميّز",
    categoriesFr: "Parfums, Bijoux, Haute Couture",
    categoriesAr: "عطور، مجوهرات، أزياء راقية",
    defaultHeroLayout: "split",
    surfaceTreatment: "gilded",
    recommendedUniverses: [
      "parfum_oud_luxe",
      "oud_ambre_nuit",
      "bijoux_horlogerie",
      "emeraude_velours_joaillerie",
      "bordeaux_velours_royal",
      "marbre_blanc_or",
      "mode_haute_couture",
    ],
    brandFontClass: "font-serif tracking-wide",
    heroTitleClass: "font-serif tracking-tight",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-[22px] sm:rounded-[28px]",
    heroImgClass: "rounded-[14px] sm:rounded-2xl",
    heroRingClass: "rounded-full border opacity-55",
    trustCapsuleClass: "rounded-[18px] sm:rounded-full",
    catChipClass: "rounded-full sm:rounded-2xl",
    cardRadiusClass: "rounded-[16px] sm:rounded-[22px]",
    cardImgClass: "aspect-square rounded-[12px] sm:aspect-[4/4.2] sm:rounded-[16px]",
    cardTitleClass: "font-serif font-bold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "editorial_vogue",
    nameFr: "Éditorial Magazine",
    nameAr: "مجلة أزياء راقية",
    taglineFr: "Grands titres couture, allure magazine & cadre galerie",
    taglineAr: "عناوين فاخرة بأسلوب مجلات الموضة العالمية",
    categoriesFr: "Mode, Parfums, Bijoux, Optique",
    categoriesAr: "موضة، عطور، مجوهرات، نظارات",
    defaultHeroLayout: "centered",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "mode_haute_couture",
      "runway_graphite_noir",
      "kinfolk_linen_stone",
      "byredo_smoke_ivory",
      "noir_platine_minimal",
      "bordeaux_velours_royal",
      "marbre_blanc_or",
      "parfum_oud_luxe",
    ],
    brandFontClass: "font-serif italic tracking-[0.14em]",
    heroTitleClass: "font-serif font-normal tracking-wide",
    heroCtaClass: "rounded-none uppercase tracking-[0.2em]",
    heroFrameClass: "rounded-none sm:rounded-sm",
    heroImgClass: "rounded-none",
    heroRingClass: "rounded-none border opacity-35",
    trustCapsuleClass: "rounded-none sm:rounded-sm",
    catChipClass: "rounded-none sm:rounded-sm uppercase tracking-wider",
    cardRadiusClass: "rounded-none sm:rounded-sm",
    cardImgClass: "aspect-[3/3.8] rounded-none sm:aspect-[3/4] sm:rounded-none",
    cardTitleClass: "font-serif font-medium tracking-wide",
    cardCtaClass: "rounded-none uppercase tracking-[0.16em]",
    badgeShapeClass: "rounded-none uppercase tracking-widest",
  },
  {
    id: "minimal_chic",
    nameFr: "Minimaliste Paris",
    nameAr: "مينيمال باريسي أنيق",
    taglineFr: "Hero centré lookbook, lignes nettes & chic épuré",
    taglineAr: "واجهة هادئة، خطوط مستقيمة وأناقة باريسية",
    categoriesFr: "Mode, Optique, Maison Chic",
    categoriesAr: "أزياء، نظارات، ديكور عصري",
    defaultHeroLayout: "centered",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "mode_haute_couture",
      "kinfolk_linen_stone",
      "byredo_smoke_ivory",
      "aesop_alabaster_clay",
      "travertin_arch_studio",
      "titanium_studio_light",
      "minimal_porcelaine",
      "noir_platine_minimal",
      "maison_mobilier_clair",
      "sable_sahara_dune",
      "marbre_blanc_or",
    ],
    brandFontClass: "font-sans uppercase tracking-[0.18em] font-semibold",
    heroTitleClass: "font-sans font-light tracking-tight",
    heroCtaClass: "rounded-md uppercase tracking-widest",
    heroFrameClass: "rounded-lg",
    heroImgClass: "rounded-md",
    heroRingClass: "rounded-lg border opacity-30",
    trustCapsuleClass: "rounded-lg sm:rounded-xl",
    catChipClass: "rounded-md sm:rounded-lg",
    cardRadiusClass: "rounded-lg sm:rounded-xl",
    cardImgClass: "aspect-[3/3.6] rounded-md sm:aspect-[3/3.8] sm:rounded-lg",
    cardTitleClass: "font-sans font-semibold tracking-normal",
    cardCtaClass: "rounded-md uppercase tracking-wider",
    badgeShapeClass: "rounded-sm uppercase tracking-wider",
  },
  {
    id: "nordic_glass",
    nameFr: "Verre Nordique",
    nameAr: "زجاج نورديك عصري",
    taglineFr: "Cartes verre givré ultra-modernes & reflets purs",
    taglineAr: "تصميم زجاجي حديث، شفافية ولمعان راقٍ",
    categoriesFr: "Cosmétiques, Tech, Maison, Optique",
    categoriesAr: "تجميل، تقنية، ديكور، نظارات",
    defaultHeroLayout: "split",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "titanium_studio_light",
      "glossier_peony_cloud",
      "minimal_porcelaine",
      "maison_mobilier_clair",
      "cosmetique_beaute_rose",
      "hightech_gaming",
      "lavande_soie_paris",
      "bleu_mediterranee_sidibou",
    ],
    brandFontClass: "font-sans font-bold tracking-tight",
    heroTitleClass: "font-sans font-bold tracking-tight",
    heroCtaClass: "rounded-2xl",
    heroFrameClass: "rounded-[24px] sm:rounded-[32px]",
    heroImgClass: "rounded-[18px] sm:rounded-[24px]",
    heroRingClass: "rounded-[34px] border opacity-45",
    trustCapsuleClass: "rounded-[22px] sm:rounded-3xl",
    catChipClass: "rounded-full sm:rounded-2xl",
    cardRadiusClass: "rounded-[20px] sm:rounded-[26px]",
    cardImgClass: "aspect-square rounded-[15px] sm:aspect-[4/3.8] sm:rounded-[20px]",
    cardTitleClass: "font-sans font-bold tracking-tight",
    cardCtaClass: "rounded-2xl",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "royal_palace",
    nameFr: "Palais d'Or",
    nameAr: "قصر الذهب الفاخر",
    taglineFr: "Double liseré doré, prestige royal & écrin haute couture",
    taglineAr: "إطار ذهبي مزدوج، فخامة ملكية للمجوهرات والعطور",
    categoriesFr: "Parfumerie Oud, Joaillerie, Soirée",
    categoriesAr: "عطور عود، مجوهرات ذهب، سهرة",
    defaultHeroLayout: "split",
    surfaceTreatment: "gilded",
    recommendedUniverses: [
      "parfum_oud_luxe",
      "oud_ambre_nuit",
      "emeraude_velours_joaillerie",
      "bijoux_horlogerie",
      "bordeaux_velours_royal",
      "marbre_blanc_or",
    ],
    brandFontClass: "font-serif uppercase tracking-[0.22em] font-bold",
    heroTitleClass: "font-serif font-bold tracking-wide",
    heroCtaClass: "rounded-full uppercase tracking-widest",
    heroFrameClass: "rounded-t-[44px] rounded-b-[16px] sm:rounded-t-[60px] sm:rounded-b-[20px]",
    heroImgClass: "rounded-t-[36px] rounded-b-[12px] sm:rounded-t-[50px] sm:rounded-b-[14px]",
    heroRingClass: "rounded-full border-2 opacity-60",
    trustCapsuleClass: "rounded-2xl sm:rounded-full",
    catChipClass: "rounded-full sm:rounded-2xl",
    cardRadiusClass: "rounded-t-[24px] rounded-b-[14px] sm:rounded-t-[30px] sm:rounded-b-[18px]",
    cardImgClass: "aspect-square rounded-t-[20px] rounded-b-[10px] sm:aspect-[4/4.2] sm:rounded-t-[24px] sm:rounded-b-[12px]",
    cardTitleClass: "font-serif font-bold tracking-wide",
    cardCtaClass: "rounded-full uppercase tracking-wider",
    badgeShapeClass: "rounded-full uppercase tracking-wider",
  },
  {
    id: "soft_beauty",
    nameFr: "Douceur & Beauté",
    nameAr: "نعومة وجمال",
    taglineFr: "Courbes nuage ultra-douces, cartes pastel & pilules",
    taglineAr: "زوايا ناعمة جداً، ألوان هادئة وبطاقات أنيقة",
    categoriesFr: "Cosmétiques, Skincare, Bébé, Bien-être",
    categoriesAr: "تجميل، عناية، أطفال، رفاهية",
    defaultHeroLayout: "split",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "cosmetique_beaute_rose",
      "glossier_peony_cloud",
      "aesop_alabaster_clay",
      "enfants_jouets_pastel",
      "lavande_soie_paris",
      "bio_nature_olive",
      "maison_mobilier_clair",
    ],
    brandFontClass: "font-serif font-semibold tracking-normal",
    heroTitleClass: "font-serif font-semibold tracking-tight",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-[30px] sm:rounded-[38px]",
    heroImgClass: "rounded-[24px] sm:rounded-[30px]",
    heroRingClass: "rounded-full border-2 border-dashed opacity-45",
    trustCapsuleClass: "rounded-[26px] sm:rounded-full",
    catChipClass: "rounded-full sm:rounded-[24px]",
    cardRadiusClass: "rounded-[22px] sm:rounded-[28px]",
    cardImgClass: "aspect-square rounded-[18px] sm:aspect-square sm:rounded-[22px]",
    cardTitleClass: "font-sans font-bold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "medina_atelier",
    nameFr: "Atelier & Médina",
    nameAr: "ورشة وأصالة المدينة",
    taglineFr: "Arches méditerranéennes, cadre galerie & chaleur",
    taglineAr: "أقواس متوسطية، طابع تقليدي دافئ وراقي",
    categoriesFr: "Artisanat, Bio, Pâtisserie, Déco",
    categoriesAr: "صناعات تقليدية، طبيعي، حلويات، ديكور",
    defaultHeroLayout: "split",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "artisanat_medina",
      "bleu_mediterranee_sidibou",
      "bio_nature_olive",
      "patisserie_gourmet",
      "sable_sahara_dune",
      "parfum_oud_luxe",
    ],
    brandFontClass: "font-serif font-bold tracking-wide",
    heroTitleClass: "font-serif font-bold tracking-normal",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-t-[90px] rounded-b-[20px] sm:rounded-t-[130px] sm:rounded-b-[26px]",
    heroImgClass: "rounded-t-[82px] rounded-b-[14px] sm:rounded-t-[118px] sm:rounded-b-[18px]",
    heroRingClass: "rounded-t-full rounded-b-3xl border opacity-45",
    trustCapsuleClass: "rounded-[20px] sm:rounded-3xl",
    catChipClass: "rounded-full sm:rounded-t-3xl sm:rounded-b-xl",
    cardRadiusClass: "rounded-t-[28px] rounded-b-[14px] sm:rounded-t-[36px] sm:rounded-b-[18px]",
    cardImgClass: "aspect-square rounded-t-[24px] rounded-b-[10px] sm:aspect-[4/4] sm:rounded-t-[30px] sm:rounded-b-[12px]",
    cardTitleClass: "font-serif font-bold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "organic_botanic",
    nameFr: "Botanique & Terroir",
    nameAr: "طبيعي وبيو فاخر",
    taglineFr: "Formes organiques douces, style naturel & authentique",
    taglineAr: "تصميم عضوي هادئ لمنتجات الطبيعة والزيوت والبيو",
    categoriesFr: "Bio, Huiles, Savons, Bien-être",
    categoriesAr: "بيو، زيوت، صابون طبيعي، عناية",
    defaultHeroLayout: "centered",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "bio_nature_olive",
      "matcha_ceramique_atelier",
      "aesop_alabaster_clay",
      "travertin_arch_studio",
      "sable_sahara_dune",
      "artisanat_medina",
      "lavande_soie_paris",
      "patisserie_gourmet",
    ],
    brandFontClass: "font-serif font-medium tracking-wide",
    heroTitleClass: "font-serif font-medium tracking-tight",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-tl-[40px] rounded-br-[40px] rounded-tr-2xl rounded-bl-2xl",
    heroImgClass: "rounded-tl-[32px] rounded-br-[32px] rounded-tr-xl rounded-bl-xl",
    heroRingClass: "rounded-full border opacity-40",
    trustCapsuleClass: "rounded-3xl sm:rounded-full",
    catChipClass: "rounded-full",
    cardRadiusClass: "rounded-tl-[26px] rounded-br-[26px] rounded-tr-[14px] rounded-bl-[14px]",
    cardImgClass: "aspect-square rounded-tl-[20px] rounded-br-[20px] rounded-tr-[10px] rounded-bl-[10px]",
    cardTitleClass: "font-serif font-semibold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "cyber_modern",
    nameFr: "Modern Tech & Pro",
    nameAr: "تكنولوجيا واحترافية",
    taglineFr: "Design géométrique nerveux, bento net & badges tech",
    taglineAr: "تصميم هندسي حديث، زوايا حادة ومظهر تقني",
    categoriesFr: "High-Tech, Gaming, Montres Pro",
    categoriesAr: "إلكترونيات، ألعاب، ساعات ذكية",
    defaultHeroLayout: "split",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "hightech_gaming",
      "titanium_studio_light",
      "runway_graphite_noir",
      "streetwear_sneakers",
      "bijoux_horlogerie",
      "noir_platine_minimal",
    ],
    brandFontClass: "font-sans font-black uppercase tracking-wider",
    heroTitleClass: "font-sans font-black uppercase tracking-tight",
    heroCtaClass: "rounded-xl uppercase tracking-wider",
    heroFrameClass: "rounded-xl sm:rounded-2xl",
    heroImgClass: "rounded-lg sm:rounded-xl",
    heroRingClass: "rounded-2xl border-2 opacity-40",
    trustCapsuleClass: "rounded-xl sm:rounded-2xl",
    catChipClass: "rounded-lg sm:rounded-xl",
    cardRadiusClass: "rounded-xl sm:rounded-2xl",
    cardImgClass: "aspect-square rounded-lg sm:aspect-[4/3.5] sm:rounded-xl",
    cardTitleClass: "font-sans font-extrabold tracking-tight",
    cardCtaClass: "rounded-lg uppercase tracking-wider",
    badgeShapeClass: "rounded-md uppercase tracking-wider",
  },
  {
    id: "street_drop",
    nameFr: "Urban Drop / Street",
    nameAr: "ستريت وير وسبورت",
    taglineFr: "Typo impactante, style sneakers drop & énergie urbaine",
    taglineAr: "أسلوب شبابي عصري للأحذية الرياضية والستريت وير",
    categoriesFr: "Sneakers, Streetwear, Sport, Gaming",
    categoriesAr: "سنيكرز، أزياء شبابية، رياضة",
    defaultHeroLayout: "compact",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "streetwear_sneakers",
      "hightech_gaming",
      "noir_platine_minimal",
    ],
    brandFontClass: "font-sans font-black uppercase italic tracking-tight",
    heroTitleClass: "font-sans font-black uppercase tracking-tight",
    heroCtaClass: "rounded-lg uppercase font-black tracking-wider",
    heroFrameClass: "rounded-xl",
    heroImgClass: "rounded-lg",
    heroRingClass: "rounded-xl border-2 opacity-50",
    trustCapsuleClass: "rounded-xl",
    catChipClass: "rounded-lg uppercase",
    cardRadiusClass: "rounded-xl",
    cardImgClass: "aspect-square rounded-lg sm:aspect-[4/3.6] sm:rounded-lg",
    cardTitleClass: "font-sans font-black uppercase tracking-tight",
    cardCtaClass: "rounded-lg uppercase tracking-wider",
    badgeShapeClass: "rounded-sm uppercase font-black",
  },
  {
    id: "gallery_monochrome",
    nameFr: "Galerie d'Art",
    nameAr: "معرض فني راقٍ",
    taglineFr: "Cadre muséal raffiné, sobriété architecturale & luxe",
    taglineAr: "عرض فني راقٍ يبرز جمال كل منتج بكل بساطة",
    categoriesFr: "Déco, Optique, Mode, Bijoux",
    categoriesAr: "ديكور، نظارات، أزياء، مجوهرات",
    defaultHeroLayout: "centered",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "noir_platine_minimal",
      "marbre_blanc_or",
      "minimal_porcelaine",
      "maison_mobilier_clair",
      "artisanat_medina",
    ],
    brandFontClass: "font-sans font-medium uppercase tracking-[0.26em]",
    heroTitleClass: "font-serif font-light tracking-wide",
    heroCtaClass: "rounded-full uppercase tracking-[0.18em]",
    heroFrameClass: "rounded-2xl",
    heroImgClass: "rounded-xl",
    heroRingClass: "rounded-2xl border opacity-30",
    trustCapsuleClass: "rounded-xl sm:rounded-2xl",
    catChipClass: "rounded-full uppercase tracking-wider",
    cardRadiusClass: "rounded-xl sm:rounded-2xl",
    cardImgClass: "aspect-[4/4.6] rounded-lg sm:aspect-[4/4.6] sm:rounded-xl",
    cardTitleClass: "font-sans font-medium tracking-wide",
    cardCtaClass: "rounded-full uppercase tracking-widest",
    badgeShapeClass: "rounded-sm uppercase tracking-widest",
  },
  {
    id: "boutique_pop",
    nameFr: "Vitrine Express",
    nameAr: "عرض سريع ومباشر",
    taglineFr: "Bannière compacte, accès direct au catalogue & promos",
    taglineAr: "دخول مباشر للمنتجات، تخفيضات واضحة ومبيعات سريعة",
    categoriesFr: "Pâtisserie, Cadeaux, Promos, Multi-Produits",
    categoriesAr: "حلويات، هدايا، عروض، متجر شامل",
    defaultHeroLayout: "compact",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "patisserie_gourmet",
      "enfants_jouets_pastel",
      "streetwear_sneakers",
      "minimal_porcelaine",
      "cosmetique_beaute_rose",
    ],
    brandFontClass: "font-sans font-extrabold tracking-tight",
    heroTitleClass: "font-sans font-black tracking-tight",
    heroCtaClass: "rounded-2xl",
    heroFrameClass: "rounded-2xl",
    heroImgClass: "rounded-xl",
    heroRingClass: "rounded-3xl border opacity-35",
    trustCapsuleClass: "rounded-2xl sm:rounded-2xl",
    catChipClass: "rounded-xl sm:rounded-2xl",
    cardRadiusClass: "rounded-[18px] sm:rounded-[20px]",
    cardImgClass: "aspect-square rounded-[13px] sm:aspect-[4/3.6] sm:rounded-[15px]",
    cardTitleClass: "font-sans font-extrabold tracking-tight",
    cardCtaClass: "rounded-xl",
    badgeShapeClass: "rounded-lg",
  },

  /* ============================================================================
   * 6 NOUVEAUX DESIGN STYLES INSPIRÉS D'ECOMM.DESIGN (18 ARCHITECTURES AU TOTAL)
   * Swiss Grid, Lookbook Couture, Laboratoire Apothicaire, Bento Moderne, Villa, Gourmet
   * ============================================================================ */
  {
    id: "swiss_grid",
    nameFr: "Grille Suisse (Swiss)",
    nameAr: "الشبكة السويسرية الحديثة",
    taglineFr: "Précision industrielle, bordures nettes 1px & esprit tech/design",
    taglineAr: "دقة هندسية سويسرية، خطوط حادة وأسلوب صناعي راقٍ",
    categoriesFr: "High-Tech, Design, Optique, Multi-Boutique",
    categoriesAr: "تكنولوجيا، تصميم، نظارات، متجر شامل",
    defaultHeroLayout: "compact",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "beton_suisse_minimal",
      "titanium_studio_light",
      "obsidian_emerald_tech",
      "galerie_ivoire_studio",
      "hightech_gaming",
      "noir_platine_minimal",
    ],
    brandFontClass: "font-mono font-bold uppercase tracking-[0.16em]",
    heroTitleClass: "font-sans font-bold tracking-tight",
    heroCtaClass: "rounded-none font-mono uppercase tracking-widest",
    heroFrameClass: "rounded-none",
    heroImgClass: "rounded-none",
    heroRingClass: "rounded-none border opacity-35",
    trustCapsuleClass: "rounded-none",
    catChipClass: "rounded-none font-mono uppercase",
    cardRadiusClass: "rounded-none",
    cardImgClass: "aspect-square rounded-none sm:aspect-square sm:rounded-none",
    cardTitleClass: "font-mono font-bold tracking-tight",
    cardCtaClass: "rounded-none font-mono uppercase tracking-wider",
    badgeShapeClass: "rounded-none font-mono uppercase",
  },
  {
    id: "luxury_lookbook",
    nameFr: "Lookbook Couture",
    nameAr: "لوك بوك كوتور فاخر",
    taglineFr: "Cartes portrait haute mode, serif raffiné & allure podium",
    taglineAr: "عرض أزياء طويل، خطوط راقية وأسلوب دور الأزياء العالمية",
    categoriesFr: "Mode, Parfums, Bijoux, Soirée",
    categoriesAr: "أزياء، عطور، مجوهرات، سهرات",
    defaultHeroLayout: "centered",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "cachemire_avoine_paris",
      "ardoise_londres_editorial",
      "runway_graphite_noir",
      "kinfolk_linen_stone",
      "mode_haute_couture",
      "bordeaux_velours_royal",
      "velours_nuit_encens",
    ],
    brandFontClass: "font-serif uppercase tracking-[0.26em] font-medium",
    heroTitleClass: "font-serif italic font-normal tracking-normal",
    heroCtaClass: "rounded-full uppercase tracking-[0.2em]",
    heroFrameClass: "rounded-xl sm:rounded-2xl",
    heroImgClass: "rounded-lg sm:rounded-xl",
    heroRingClass: "rounded-full border opacity-30",
    trustCapsuleClass: "rounded-xl sm:rounded-full",
    catChipClass: "rounded-full uppercase tracking-wider",
    cardRadiusClass: "rounded-lg sm:rounded-xl",
    cardImgClass: "aspect-[3/4.2] rounded-md sm:aspect-[3/4.3] sm:rounded-lg",
    cardTitleClass: "font-serif font-medium tracking-wide",
    cardCtaClass: "rounded-full uppercase tracking-[0.15em]",
    badgeShapeClass: "rounded-full uppercase tracking-widest",
  },
  {
    id: "apothecary_lab",
    nameFr: "Laboratoire Apothicaire",
    nameAr: "مختبر عناية راقٍ",
    taglineFr: "Inspiré Aesop & Le Labo : sobriété clinique, sérifs fins & luxe calme",
    taglineAr: "تصميم هادئ وبسيط مستوحى من أشهر ماركات العناية والعطور",
    categoriesFr: "Skincare, Parfums Niche, Bio, Savons",
    categoriesAr: "عناية بالبشرة، عطور نيش، طبيعي",
    defaultHeroLayout: "split",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "aesop_alabaster_clay",
      "byredo_smoke_ivory",
      "santal_creme_fluted",
      "oud_ambre_nuit",
      "perle_nacre_glass",
      "bio_nature_olive",
      "matcha_ceramique_atelier",
    ],
    brandFontClass: "font-serif font-medium tracking-[0.12em]",
    heroTitleClass: "font-serif font-normal tracking-tight",
    heroCtaClass: "rounded-sm uppercase tracking-[0.16em]",
    heroFrameClass: "rounded-md sm:rounded-lg",
    heroImgClass: "rounded-sm sm:rounded-md",
    heroRingClass: "rounded-lg border opacity-35",
    trustCapsuleClass: "rounded-md sm:rounded-lg",
    catChipClass: "rounded-sm uppercase tracking-wider",
    cardRadiusClass: "rounded-md sm:rounded-lg",
    cardImgClass: "aspect-[4/4.3] rounded-sm sm:aspect-[4/4.4] sm:rounded-md",
    cardTitleClass: "font-serif font-medium tracking-normal",
    cardCtaClass: "rounded-sm uppercase tracking-[0.14em]",
    badgeShapeClass: "rounded-sm uppercase tracking-wider",
  },
  {
    id: "bento_studio",
    nameFr: "Bento Studio Moderne",
    nameAr: "بينتو ستوديو عصري",
    taglineFr: "Modules Bento arrondis, verre doux & hiérarchie ultra-claire",
    taglineAr: "بطاقات بينتو حديثة، تنظيم ممتاز ولمسة عصرية",
    categoriesFr: "Tech, Beauté, Maison, Multi-Boutique",
    categoriesAr: "تقنية، تجميل، منزل، متجر شامل",
    defaultHeroLayout: "split",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "titanium_studio_light",
      "obsidian_emerald_tech",
      "galerie_ivoire_studio",
      "perle_nacre_glass",
      "glossier_peony_cloud",
      "coton_ciel_nuage",
      "minimal_porcelaine",
    ],
    brandFontClass: "font-sans font-extrabold tracking-tight",
    heroTitleClass: "font-sans font-extrabold tracking-tight",
    heroCtaClass: "rounded-2xl",
    heroFrameClass: "rounded-[26px] sm:rounded-[32px]",
    heroImgClass: "rounded-[18px] sm:rounded-[24px]",
    heroRingClass: "rounded-[34px] border opacity-40",
    trustCapsuleClass: "rounded-[24px] sm:rounded-[26px]",
    catChipClass: "rounded-2xl",
    cardRadiusClass: "rounded-[22px] sm:rounded-[26px]",
    cardImgClass: "aspect-square rounded-[16px] sm:aspect-[4/3.8] sm:rounded-[20px]",
    cardTitleClass: "font-sans font-bold tracking-tight",
    cardCtaClass: "rounded-2xl",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "mediterranean_resort",
    nameFr: "Villa Méditerranée",
    nameAr: "فيلا متوسطية دافئة",
    taglineFr: "Arches solaires douces, serif italique & luxe estival apaisant",
    taglineAr: "أقواس ناعمة، إضاءة دافئة وأناقة متوسطية راقية",
    categoriesFr: "Artisanat, Déco, Mode Été, Parfums",
    categoriesAr: "ديكور، صناعة تقليدية، أزياء، عطور",
    defaultHeroLayout: "split",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "travertin_arch_studio",
      "argile_sable_terrazzo",
      "bleu_mediterranee_sidibou",
      "artisanat_medina",
      "sable_sahara_dune",
      "miel_figuier_terroir",
    ],
    brandFontClass: "font-serif italic font-semibold tracking-wide",
    heroTitleClass: "font-serif font-medium tracking-normal",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-t-[100px] rounded-b-[24px] sm:rounded-t-[140px] sm:rounded-b-[30px]",
    heroImgClass: "rounded-t-[90px] rounded-b-[16px] sm:rounded-t-[126px] sm:rounded-b-[20px]",
    heroRingClass: "rounded-t-full rounded-b-3xl border opacity-45",
    trustCapsuleClass: "rounded-3xl sm:rounded-full",
    catChipClass: "rounded-full",
    cardRadiusClass: "rounded-t-[32px] rounded-b-[18px] sm:rounded-t-[40px] sm:rounded-b-[22px]",
    cardImgClass: "aspect-square rounded-t-[26px] rounded-b-[12px] sm:aspect-[4/4.1] sm:rounded-t-[34px] sm:rounded-b-[14px]",
    cardTitleClass: "font-serif font-semibold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "gourmet_atelier",
    nameFr: "Comptoir Gourmet",
    nameAr: "مذاق وحلويات فاخرة",
    taglineFr: "Chaleur artisanale, badges sceau & mise en valeur appétissante",
    taglineAr: "واجهة دافئة ومغرية للقهوة، الحلويات والمنتجات الطبيعية",
    categoriesFr: "Café, Pâtisserie, Chocolat, Miel & Bio",
    categoriesAr: "قهوة، حلويات، شوكولاتة، عسل",
    defaultHeroLayout: "split",
    surfaceTreatment: "gilded",
    recommendedUniverses: [
      "espresso_roast_atelier",
      "miel_figuier_terroir",
      "matcha_ceramique_atelier",
      "patisserie_gourmet",
      "noyer_architecte_dark",
      "onyx_or_rose_joaillerie",
      "quartz_champagne_galerie",
    ],
    brandFontClass: "font-serif font-bold tracking-wide",
    heroTitleClass: "font-serif font-bold tracking-tight",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-[24px] sm:rounded-[30px]",
    heroImgClass: "rounded-[18px] sm:rounded-[22px]",
    heroRingClass: "rounded-full border-2 border-dashed opacity-45",
    trustCapsuleClass: "rounded-2xl sm:rounded-full",
    catChipClass: "rounded-full sm:rounded-2xl",
    cardRadiusClass: "rounded-[20px] sm:rounded-[24px]",
    cardImgClass: "aspect-square rounded-[14px] sm:aspect-[4/3.8] sm:rounded-[18px]",
    cardTitleClass: "font-serif font-bold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full uppercase tracking-wider",
  },
  {
    id: "flagship_prestige",
    nameFr: "Flagship Prestige",
    nameAr: "فلاغشيب بريستيج فاخر",
    taglineFr: "Inspiré Shopify Plus Prestige : espace calme, luxe discret & cadres raffinés",
    taglineAr: "مستوحى من أكبر متاجر الفخامة: مساحات هادئة وإبراز مثالي للمنتج",
    categoriesFr: "Mode, Joaillerie, Parfums, Cuir",
    categoriesAr: "أزياء، مجوهرات، عطور، جلديات",
    defaultHeroLayout: "centered",
    surfaceTreatment: "gilded",
    recommendedUniverses: [
      "flagship_chrome_alabaster",
      "velvet_espresso_couture",
      "pearl_champagne_atelier",
      "saffron_oud_palace",
      "marbre_blanc_or",
      "cachemire_avoine_paris",
    ],
    brandFontClass: "font-serif uppercase tracking-[0.22em]",
    heroTitleClass: "font-serif font-normal tracking-tight",
    heroCtaClass: "rounded-none uppercase tracking-[0.2em]",
    heroFrameClass: "rounded-[4px] sm:rounded-[6px]",
    heroImgClass: "rounded-[2px]",
    heroRingClass: "rounded-[6px] border opacity-35",
    trustCapsuleClass: "rounded-none sm:rounded-[4px]",
    catChipClass: "rounded-none uppercase tracking-[0.14em]",
    cardRadiusClass: "rounded-[4px] sm:rounded-[6px]",
    cardImgClass: "aspect-[4/4.6] rounded-[2px] sm:aspect-[3/3.7]",
    cardTitleClass: "font-serif font-medium tracking-wide",
    cardCtaClass: "rounded-none uppercase tracking-[0.16em]",
    badgeShapeClass: "rounded-none uppercase tracking-[0.14em]",
  },
  {
    id: "headless_editorial",
    nameFr: "Headless Galerie",
    nameAr: "معرض حديث بلا حدود",
    taglineFr: "Inspiré Next.js & Webflow Flagship : lignes architecturales & contrastes nets",
    taglineAr: "تصميم عصري نظيف بخطوط معمارية دقيقة وأسلوب معرض فني",
    categoriesFr: "Mode, Optique, Déco, Multi-Boutique",
    categoriesAr: "موضة، ديكور، نظارات، متجر شامل",
    defaultHeroLayout: "split",
    surfaceTreatment: "bordered",
    recommendedUniverses: [
      "flagship_chrome_alabaster",
      "titanium_silver_grid",
      "galerie_ivoire_studio",
      "ardoise_londres_editorial",
      "beton_suisse_minimal",
      "noir_platine_minimal",
    ],
    brandFontClass: "font-sans font-black uppercase tracking-[0.16em]",
    heroTitleClass: "font-sans font-bold tracking-tighter",
    heroCtaClass: "rounded-md uppercase tracking-[0.14em]",
    heroFrameClass: "rounded-xl sm:rounded-2xl",
    heroImgClass: "rounded-lg sm:rounded-xl",
    heroRingClass: "rounded-2xl border opacity-40",
    trustCapsuleClass: "rounded-xl",
    catChipClass: "rounded-md uppercase tracking-wider",
    cardRadiusClass: "rounded-xl",
    cardImgClass: "aspect-[4/4.2] rounded-lg sm:aspect-[4/4.3]",
    cardTitleClass: "font-sans font-semibold tracking-tight",
    cardCtaClass: "rounded-md uppercase tracking-wider",
    badgeShapeClass: "rounded-sm uppercase tracking-wider",
  },
  {
    id: "quiet_luxury",
    nameFr: "Quiet Luxury",
    nameAr: "فخامة هادئة راقية",
    taglineFr: "Inspiré The Row & Totême : zéro bruit visuel, sérifs fins & allure couture",
    taglineAr: "بساطة فاخرة وأنيقة بلا زحام لإبراز جودة المنتجات",
    categoriesFr: "Prêt-à-Porter, Sacs, Parfums, Bijoux",
    categoriesAr: "ملابس راقية، حقائب، عطور، مجوهرات",
    defaultHeroLayout: "centered",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "velvet_espresso_couture",
      "flagship_chrome_alabaster",
      "cachemire_avoine_paris",
      "kinfolk_linen_stone",
      "santal_creme_fluted",
      "byredo_smoke_ivory",
    ],
    brandFontClass: "font-serif font-normal tracking-[0.18em]",
    heroTitleClass: "font-serif italic font-normal tracking-tight",
    heroCtaClass: "rounded-full tracking-[0.14em]",
    heroFrameClass: "rounded-[14px] sm:rounded-[18px]",
    heroImgClass: "rounded-[10px] sm:rounded-[14px]",
    heroRingClass: "rounded-2xl border opacity-30",
    trustCapsuleClass: "rounded-xl sm:rounded-full",
    catChipClass: "rounded-full",
    cardRadiusClass: "rounded-[12px] sm:rounded-[16px]",
    cardImgClass: "aspect-[3/3.6] rounded-[8px] sm:aspect-[3/3.7] sm:rounded-[12px]",
    cardTitleClass: "font-serif font-normal tracking-wide",
    cardCtaClass: "rounded-full tracking-wider",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "clean_clinical",
    nameFr: "Clinique Beauté Glow",
    nameAr: "بيوتي كلينيك عصري",
    taglineFr: "Inspiré Rhode & VB Beauty : verre pur, formes douces & mise en avant soins",
    taglineAr: "تصميم ناعم ومشرق مستوحى من أشهر ماركات العناية والتجميل",
    categoriesFr: "Skincare, Maquillage, Sérums, Bien-être",
    categoriesAr: "عناية بالبشرة، مكياج، سيروم، جمال",
    defaultHeroLayout: "split",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "silk_blush_atelier",
      "botanic_mist_serum",
      "perle_nacre_glass",
      "glossier_peony_cloud",
      "cosmetique_beaute_rose",
      "figue_velours_skincare",
    ],
    brandFontClass: "font-sans font-semibold tracking-[0.12em]",
    heroTitleClass: "font-sans font-bold tracking-tight",
    heroCtaClass: "rounded-full",
    heroFrameClass: "rounded-[28px] sm:rounded-[36px]",
    heroImgClass: "rounded-[22px] sm:rounded-[28px]",
    heroRingClass: "rounded-full border opacity-45",
    trustCapsuleClass: "rounded-2xl sm:rounded-full",
    catChipClass: "rounded-full",
    cardRadiusClass: "rounded-[22px] sm:rounded-[28px]",
    cardImgClass: "aspect-square rounded-[16px] sm:aspect-[4/4.2] sm:rounded-[22px]",
    cardTitleClass: "font-sans font-semibold tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "japandi_calm",
    nameFr: "Japandi Zen Atelier",
    nameAr: "جابندي زن طبيعي",
    taglineFr: "Équilibre japonais & scandinave : courbes douces, tons organiques & calme",
    taglineAr: "توازن هادئ ومريح للديكور، الفخار، والمنتجات الطبيعية",
    categoriesFr: "Déco Maison, Céramique, Bio, Bougies",
    categoriesAr: "ديكور منزل، خزف، طبيعي، شموع",
    defaultHeroLayout: "split",
    surfaceTreatment: "default",
    recommendedUniverses: [
      "kyoto_cedar_linen",
      "terracotta_plaster_villa",
      "travertin_arch_studio",
      "matcha_ceramique_atelier",
      "bio_nature_olive",
      "maison_mobilier_clair",
    ],
    brandFontClass: "font-serif font-medium tracking-[0.14em]",
    heroTitleClass: "font-serif font-medium tracking-tight",
    heroCtaClass: "rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm",
    heroFrameClass: "rounded-tl-[36px] rounded-br-[36px] rounded-tr-xl rounded-bl-xl",
    heroImgClass: "rounded-tl-[28px] rounded-br-[28px] rounded-tr-lg rounded-bl-lg",
    heroRingClass: "rounded-full border opacity-35",
    trustCapsuleClass: "rounded-2xl",
    catChipClass: "rounded-full",
    cardRadiusClass: "rounded-tl-[24px] rounded-br-[24px] rounded-tr-lg rounded-bl-lg",
    cardImgClass: "aspect-square rounded-tl-[18px] rounded-br-[18px] rounded-tr-md rounded-bl-md",
    cardTitleClass: "font-serif font-medium tracking-tight",
    cardCtaClass: "rounded-full",
    badgeShapeClass: "rounded-full",
  },
  {
    id: "kinetic_flagship",
    nameFr: "Flagship Tech Pro",
    nameAr: "فلاغشيب تقني متطور",
    taglineFr: "Inspiré Apple & Nothing : géométrie chirurgicale, cartes verre & contraste fort",
    taglineAr: "واجهة تقنية فائقة الدقة للأجهزة الذكية، الصوتيات والأحذية الرياضية",
    categoriesFr: "High-Tech, Audio, Gaming, Sneakers",
    categoriesAr: "تقنية، سماعات، جيمنج، سنيكرز",
    defaultHeroLayout: "compact",
    surfaceTreatment: "glass",
    recommendedUniverses: [
      "carbon_cobalt_headless",
      "titanium_silver_grid",
      "obsidian_platinum_vault",
      "obsidian_emerald_tech",
      "titanium_studio_light",
      "hightech_gaming",
    ],
    brandFontClass: "font-sans font-black uppercase tracking-[0.14em]",
    heroTitleClass: "font-sans font-extrabold tracking-tight",
    heroCtaClass: "rounded-lg uppercase tracking-wider",
    heroFrameClass: "rounded-xl sm:rounded-2xl",
    heroImgClass: "rounded-lg sm:rounded-xl",
    heroRingClass: "rounded-2xl border opacity-45",
    trustCapsuleClass: "rounded-xl",
    catChipClass: "rounded-lg uppercase tracking-wider",
    cardRadiusClass: "rounded-xl sm:rounded-2xl",
    cardImgClass: "aspect-square rounded-lg sm:rounded-xl",
    cardTitleClass: "font-sans font-extrabold tracking-tight",
    cardCtaClass: "rounded-lg uppercase tracking-wider",
    badgeShapeClass: "rounded-md uppercase tracking-wider",
  },
  {
    id: "area_modular",
    nameFr: "AREA Modulaire Pointillé",
    nameAr: "AREA موديلار متقطع",
    taglineFr: "Inspiré AREA : cartes blanches à bordures pointillées, icônes catégories & boutons noirs nets",
    taglineAr: "تصميم AREA العصري: بطاقات بيضاء بحدود متقطعة، أيقونات فئات منظمة وأزرار واضحة",
    categoriesFr: "Sneakers, Streetwear, Accessoires, Multi-Boutique",
    categoriesAr: "سنيكرز، أزياء، إكسسوارات، متجر شامل",
    defaultHeroLayout: "split",
    surfaceTreatment: "dashed",
    recommendedUniverses: [
      "area_modular_white",
      "streetwear_sneakers",
      "titanium_silver_grid",
      "galerie_ivoire_studio",
      "beton_suisse_minimal",
      "minimal_porcelaine",
    ],
    brandFontClass: "font-mono font-black uppercase tracking-[0.2em]",
    heroTitleClass: "font-mono font-bold tracking-tight",
    heroCtaClass: "rounded-[4px] font-mono uppercase tracking-[0.14em]",
    heroFrameClass: "rounded-xl border-dashed sm:rounded-2xl",
    heroImgClass: "rounded-lg sm:rounded-xl",
    heroRingClass: "rounded-full border border-dashed opacity-50",
    trustCapsuleClass: "rounded-xl border-dashed",
    catChipClass: "rounded-xl border-dashed",
    cardRadiusClass: "rounded-xl border-dashed sm:rounded-2xl",
    cardImgClass: "aspect-square rounded-lg sm:rounded-xl",
    cardTitleClass: "font-mono font-bold tracking-tight",
    cardCtaClass: "rounded-[4px] font-mono uppercase tracking-wider",
    badgeShapeClass: "rounded-[4px] font-mono uppercase tracking-wider",
  },
];

export function getStoreDesignStyle(
  styleId?: string | null,
  universeId?: string | null
): StoreDesignStylePreset {
  if (styleId) {
    const exact = STORE_DESIGN_STYLES.find((s) => s.id === styleId);
    if (exact) return exact;
  }
  if (universeId) {
    const matched = STORE_DESIGN_STYLES.find((s) =>
      s.recommendedUniverses.includes(universeId)
    );
    if (matched) return matched;
  }
  return STORE_DESIGN_STYLES[0];
}

export function getRecommendedDesignStylesForUniverse(
  universeId?: string | null
): (StoreDesignStylePreset & { recommended: boolean })[] {
  const mapped = STORE_DESIGN_STYLES.map((style) => ({
    ...style,
    recommended: universeId
      ? style.recommendedUniverses.includes(universeId)
      : style.id === "luxe_maison",
  }));
  return mapped.sort((a, b) => Number(b.recommended) - Number(a.recommended));
}

export interface StoreLatinFontOption {
  id: StoreFontLatin;
  name: string;
  tagFr: string;
  sample: string;
  fontFamily: string;
}

export interface StoreArabicFontOption {
  id: StoreFontArabic;
  name: string;
  nameAr: string;
  tagFr: string;
  sampleAr: string;
  fontFamily: string;
}

export interface StoreTextColorPalette {
  id: string;
  nameFr: string;
  nameAr: string;
  descriptionFr: string;
  title_color: string;
  accent_text_color: string;
  body_text_color: string;
  price_color: string;
  button_text_color: string;
  swatches: [string, string, string, string];
}

export const STORE_LATIN_FONTS: StoreLatinFontOption[] = [
  {
    id: "inter",
    name: "Inter",
    tagFr: "Moderne & Épuré",
    sample: "Collection Élégance",
    fontFamily: "var(--font-inter), system-ui, sans-serif",
  },
  {
    id: "playfair",
    name: "Playfair Display",
    tagFr: "Luxe & Haute Couture",
    sample: "Maison de Prestige",
    fontFamily: "var(--font-playfair), Georgia, serif",
  },
  {
    id: "cormorant",
    name: "Cormorant Garamond",
    tagFr: "Éditorial & Raffiné",
    sample: "Atelier d'Exception",
    fontFamily: "var(--font-cormorant), Georgia, serif",
  },
  {
    id: "cinzel",
    name: "Cinzel",
    tagFr: "Royal & Joaillerie",
    sample: "MAISON IMPÉRIALE",
    fontFamily: "var(--font-cinzel), Georgia, serif",
  },
  {
    id: "bodoni_moda",
    name: "DM Serif Display",
    tagFr: "Magazine & Vogue",
    sample: "Haute Parfumerie",
    fontFamily: "var(--font-bodoni-moda), Georgia, serif",
  },
  {
    id: "lora",
    name: "Lora",
    tagFr: "Classique & Doux",
    sample: "Savoir-Faire Unique",
    fontFamily: "var(--font-lora), Georgia, serif",
  },
  {
    id: "poppins",
    name: "Poppins",
    tagFr: "Chic & Arrondi",
    sample: "Tendances du Jour",
    fontFamily: "var(--font-poppins), system-ui, sans-serif",
  },
  {
    id: "montserrat",
    name: "Montserrat",
    tagFr: "Géométrique & Pro",
    sample: "NOUVELLE SAISON",
    fontFamily: "var(--font-montserrat), system-ui, sans-serif",
  },
  {
    id: "raleway",
    name: "Raleway",
    tagFr: "Mode & Fin",
    sample: "Boutique Signature",
    fontFamily: "var(--font-raleway), system-ui, sans-serif",
  },
  {
    id: "dm_sans",
    name: "Plus Jakarta Sans",
    tagFr: "Minimaliste & Pur",
    sample: "Design Essentiel",
    fontFamily: "var(--font-dm-sans), system-ui, sans-serif",
  },
  {
    id: "outfit",
    name: "Outfit",
    tagFr: "Créatif & Moderne",
    sample: "Sélection Premium",
    fontFamily: "var(--font-outfit), system-ui, sans-serif",
  },
  {
    id: "space_grotesk",
    name: "Space Grotesk",
    tagFr: "Tech & Urbain",
    sample: "Édition Limitée 2026",
    fontFamily: "var(--font-space-grotesk), system-ui, sans-serif",
  },
];

export const STORE_ARABIC_FONTS: StoreArabicFontOption[] = [
  {
    id: "cairo",
    name: "Cairo",
    nameAr: "القاهرة",
    tagFr: "Moderne & Équilibré",
    sampleAr: "تشكيلة فاخرة وأنيقة",
    fontFamily: "var(--font-cairo), var(--font-inter), sans-serif",
  },
  {
    id: "amiri",
    name: "Amiri",
    nameAr: "أميري",
    tagFr: "Calligraphie & Luxe",
    sampleAr: "دار الأناقة والفخامة",
    fontFamily: "var(--font-amiri), Georgia, serif",
  },
  {
    id: "el_messiri",
    name: "El Messiri",
    nameAr: "المسيري",
    tagFr: "Chic & Artistique",
    sampleAr: "أناقة وعطور فاخرة",
    fontFamily: "var(--font-el-messiri), sans-serif",
  },
  {
    id: "reem_kufi",
    name: "Reem Kufi",
    nameAr: "ريم كوفي",
    tagFr: "Kufi Royal & Médina",
    sampleAr: "أصالة وجمال تونسي",
    fontFamily: "var(--font-reem-kufi), sans-serif",
  },
  {
    id: "tajawal",
    name: "Tajawal",
    nameAr: "تجوّل",
    tagFr: "Doux & Minimaliste",
    sampleAr: "تصاميم عصرية راقية",
    fontFamily: "var(--font-tajawal), sans-serif",
  },
  {
    id: "almarai",
    name: "Almarai",
    nameAr: "المراعي",
    tagFr: "Clair & Commercial",
    sampleAr: "عروض حصرية اليوم",
    fontFamily: "var(--font-almarai), sans-serif",
  },
  {
    id: "readex_pro",
    name: "Readex Pro",
    nameAr: "ريدكس برو",
    tagFr: "Moderne & Tech",
    sampleAr: "جودة عالية وتوصيل سريع",
    fontFamily: "var(--font-readex-pro), sans-serif",
  },
  {
    id: "ibm_plex_arabic",
    name: "IBM Plex Arabic",
    nameAr: "آي بي إم عربي",
    tagFr: "Pro & Épuré",
    sampleAr: "متجر عصري وموثوق",
    fontFamily: "var(--font-ibm-plex-arabic), sans-serif",
  },
  {
    id: "changa",
    name: "Changa",
    nameAr: "شانغا",
    tagFr: "Géométrique & Impact",
    sampleAr: "تخفيضات الموسم الجديد",
    fontFamily: "var(--font-changa), sans-serif",
  },
  {
    id: "noto_naskh",
    name: "Noto Naskh",
    nameAr: "نسخ كلاسيكي",
    tagFr: "Classique & Artisanal",
    sampleAr: "إبداع وجودة تونسية",
    fontFamily: "var(--font-noto-naskh), Georgia, serif",
  },
];

export const STORE_TEXT_SWATCHES = [
  "#FFFFFF",
  "#FAF6EE",
  "#111113",
  "#1E293B",
  "#D8B35C",
  "#B8860B",
  "#966446",
  "#C2410C",
  "#881337",
  "#E11D48",
  "#5B3CF5",
  "#0F766E",
  "#059669",
  "#0284C7",
  "#7E22CE",
  "#E5AA9B",
  "#6B7280",
  "#B7AA98",
];

export const STORE_TEXT_COLOR_PALETTES: StoreTextColorPalette[] = [
  {
    id: "auto",
    nameFr: "Auto du thème",
    nameAr: "تلقائي حسب الثيم",
    descriptionFr: "Couleurs équilibrées selon votre fond",
    title_color: "",
    accent_text_color: "",
    body_text_color: "",
    price_color: "",
    button_text_color: "",
    swatches: ["#16192C", "#5B3CF5", "#64748B", "#FFFFFF"],
  },
  {
    id: "gold_ivory",
    nameFr: "Or & Ivoire Luxe",
    nameAr: "ذهبي وعاجي فاخر",
    descriptionFr: "Parfait pour fonds sombres & chic",
    title_color: "#FAF6EE",
    accent_text_color: "#E4C16F",
    body_text_color: "#C5B9A5",
    price_color: "#F3D37A",
    button_text_color: "#111113",
    swatches: ["#FAF6EE", "#E4C16F", "#C5B9A5", "#F3D37A"],
  },
  {
    id: "ink_bronze",
    nameFr: "Encre & Bronze",
    nameAr: "حبر وبرونز دافئ",
    descriptionFr: "Idéal sur fonds clairs, crème & lin",
    title_color: "#1B1612",
    accent_text_color: "#9E6A3A",
    body_text_color: "#6A5D50",
    price_color: "#8A5428",
    button_text_color: "#FFFFFF",
    swatches: ["#1B1612", "#9E6A3A", "#6A5D50", "#8A5428"],
  },
  {
    id: "rose_cocoa",
    nameFr: "Rose Poudré & Cacao",
    nameAr: "وردي وكاكاو ناعم",
    descriptionFr: "Doux pour beauté, mode & pâtisserie",
    title_color: "#3A2229",
    accent_text_color: "#C84B78",
    body_text_color: "#7C5A65",
    price_color: "#B42B5E",
    button_text_color: "#FFFFFF",
    swatches: ["#3A2229", "#C84B78", "#7C5A65", "#B42B5E"],
  },
  {
    id: "emerald_cream",
    nameFr: "Émeraude & Forêt",
    nameAr: "زمردي وطبيعي",
    descriptionFr: "Naturel pour bio, maison & artisanat",
    title_color: "#142921",
    accent_text_color: "#0F766E",
    body_text_color: "#4F6B60",
    price_color: "#047857",
    button_text_color: "#FFFFFF",
    swatches: ["#142921", "#0F766E", "#4F6B60", "#047857"],
  },
  {
    id: "obsidian_cyan",
    nameFr: "Blanc Pur & Néon",
    nameAr: "أبيض نقي وأزرق عصري",
    descriptionFr: "Contraste fort pour tech & sport",
    title_color: "#FFFFFF",
    accent_text_color: "#38BDF8",
    body_text_color: "#CBD5E1",
    price_color: "#34D399",
    button_text_color: "#0B1120",
    swatches: ["#FFFFFF", "#38BDF8", "#CBD5E1", "#34D399"],
  },
  {
    id: "royal_navy_gold",
    nameFr: "Bleu Royal & Or",
    nameAr: "أزرق ملكي وذهبي",
    descriptionFr: "Prestige marin, montres & bijoux",
    title_color: "#0F1D3A",
    accent_text_color: "#B8860B",
    body_text_color: "#4B5D7A",
    price_color: "#1D4ED8",
    button_text_color: "#FFFFFF",
    swatches: ["#0F1D3A", "#B8860B", "#4B5D7A", "#1D4ED8"],
  },
  {
    id: "terracotta_sand",
    nameFr: "Terracotta & Sable",
    nameAr: "تراكوتا ورملي",
    descriptionFr: "Chaleur artisanale & médina",
    title_color: "#2E1C14",
    accent_text_color: "#C2410C",
    body_text_color: "#7C5E4E",
    price_color: "#9A3412",
    button_text_color: "#FFFBF5",
    swatches: ["#2E1C14", "#C2410C", "#7C5E4E", "#9A3412"],
  },
  {
    id: "burgundy_champagne",
    nameFr: "Bordeaux & Champagne",
    nameAr: "عنابي وشامبانيا",
    descriptionFr: "Parfumerie de soirée & haute couture",
    title_color: "#FFF7F2",
    accent_text_color: "#F3C68F",
    body_text_color: "#DFC4BD",
    price_color: "#FDE0B6",
    button_text_color: "#240910",
    swatches: ["#881337", "#F3C68F", "#DFC4BD", "#FFF7F2"],
  },
  {
    id: "lavender_plum",
    nameFr: "Lavande & Prune",
    nameAr: "خزامى وبرقوقي",
    descriptionFr: "Élégance florale & soins visage",
    title_color: "#2D1B3D",
    accent_text_color: "#7E22CE",
    body_text_color: "#6B567E",
    price_color: "#6B21A8",
    button_text_color: "#FFFFFF",
    swatches: ["#2D1B3D", "#7E22CE", "#6B567E", "#E9D5FF"],
  },
  {
    id: "monochrome_editorial",
    nameFr: "Noir & Gris Magazine",
    nameAr: "أسود ورمادي فاخر",
    descriptionFr: "Minimalisme pur style galerie mode",
    title_color: "#09090B",
    accent_text_color: "#27272A",
    body_text_color: "#52525B",
    price_color: "#09090B",
    button_text_color: "#FFFFFF",
    swatches: ["#09090B", "#27272A", "#71717A", "#E4E4E7"],
  },
  {
    id: "mocha_caramel",
    nameFr: "Moka & Caramel",
    nameAr: "موكا وكراميل",
    descriptionFr: "Gourmand pour café, cuir & pâtisserie",
    title_color: "#2B1911",
    accent_text_color: "#A16207",
    body_text_color: "#6E5242",
    price_color: "#78350F",
    button_text_color: "#FFFBEB",
    swatches: ["#2B1911", "#A16207", "#6E5242", "#FDE68A"],
  },
  {
    id: "neon_violet_night",
    nameFr: "Violet Néon & Blanc",
    nameAr: "بنفسجي نيون وأبيض",
    descriptionFr: "Impact fort pour gaming & streetwear",
    title_color: "#FFFFFF",
    accent_text_color: "#A78BFA",
    body_text_color: "#CBD5E1",
    price_color: "#C084FC",
    button_text_color: "#0F0A1F",
    swatches: ["#0F0A1F", "#A78BFA", "#C084FC", "#FFFFFF"],
  },
  {
    id: "olive_mediterranean",
    nameFr: "Olivier & Crème",
    nameAr: "زيتوني وكريمي",
    descriptionFr: "Authentique pour huile, miel & bio",
    title_color: "#1F2A1A",
    accent_text_color: "#4D7C0F",
    body_text_color: "#55634D",
    price_color: "#3F6212",
    button_text_color: "#FAFDF5",
    swatches: ["#1F2A1A", "#4D7C0F", "#84A963", "#FAF6EE"],
  },
];

export function resolveStoreTypography(
  custom: Pick<
    StoreCustomization,
    | "font_latin"
    | "font_arabic"
    | "heading_font_size"
    | "body_font_size"
    | "heading_style"
    | "body_weight"
    | "title_color"
    | "accent_text_color"
    | "body_text_color"
    | "price_color"
    | "button_text_color"
  >,
  isAr: boolean,
  fallbacks: {
    titleColor: string;
    heroTitleColor: string;
    accentColor: string;
    bodyColor: string;
    heroBodyColor: string;
    priceColor?: string;
    buttonTextColor: string;
  }
) {
  const latinOpt =
    STORE_LATIN_FONTS.find((f) => f.id === custom.font_latin) ||
    STORE_LATIN_FONTS[0];
  const arabicOpt =
    STORE_ARABIC_FONTS.find((f) => f.id === custom.font_arabic) ||
    STORE_ARABIC_FONTS[0];

  const headingScaleMap: Record<StoreTextScale, number> = {
    sm: 0.88,
    md: 1,
    lg: 1.13,
    xl: 1.25,
  };
  const bodyScaleMap: Record<"sm" | "md" | "lg", number> = {
    sm: 0.92,
    md: 1,
    lg: 1.09,
  };

  const headingScale =
    headingScaleMap[custom.heading_font_size || "md"] ?? 1;
  const bodyScale = bodyScaleMap[custom.body_font_size || "md"] ?? 1;

  const headingStyleMode = custom.heading_style || "bold";
  const headingFontWeight =
    headingStyleMode === "bold"
      ? 800
      : headingStyleMode === "uppercase"
        ? 700
        : headingStyleMode === "italic"
          ? 600
          : 500;
  const headingFontStyle: "normal" | "italic" =
    headingStyleMode === "italic" ? "italic" : "normal";
  const headingTextTransform: "none" | "uppercase" =
    headingStyleMode === "uppercase" && !isAr ? "uppercase" : "none";

  const bodyFontWeight =
    custom.body_weight === "light"
      ? 300
      : custom.body_weight === "medium"
        ? 500
        : 400;

  const clean = (v?: string) => (v && /^#[0-9A-Fa-f]{6}$/.test(v) ? v : "");
  const cTitle = clean(custom.title_color);
  const cAccent = clean(custom.accent_text_color);
  const cBody = clean(custom.body_text_color);
  const cPrice = clean(custom.price_color);
  const cBtn = clean(custom.button_text_color);

  return {
    latinFont: latinOpt,
    arabicFont: arabicOpt,
    fontFamily: isAr ? arabicOpt.fontFamily : latinOpt.fontFamily,
    headingScale,
    bodyScale,
    headingStyleProps: {
      fontWeight: headingFontWeight,
      fontStyle: headingFontStyle,
      textTransform: headingTextTransform,
    } as const,
    bodyFontWeight,
    titleColor: cTitle || fallbacks.titleColor,
    heroTitleColor: cTitle || fallbacks.heroTitleColor,
    accentTextColor: cAccent || fallbacks.accentColor,
    bodyTextColor: cBody || fallbacks.bodyColor,
    heroBodyColor: cBody || fallbacks.heroBodyColor,
    priceColor: cPrice || fallbacks.priceColor || cTitle || fallbacks.titleColor,
    buttonTextColor: cBtn || fallbacks.buttonTextColor,
    hasCustomColors: Boolean(cTitle || cAccent || cBody || cPrice || cBtn),
  };
}

export function resolveStoreCustomization(
  store: Pick<
    Store,
    | "name"
    | "description"
    | "description_ar"
    | "primary_color"
    | "theme_universe"
    | "free_delivery_threshold"
    | "customization"
  >
): Required<
  Pick<
    StoreCustomization,
    | "design_style"
    | "font_latin"
    | "font_arabic"
    | "heading_font_size"
    | "body_font_size"
    | "heading_style"
    | "body_weight"
    | "title_color"
    | "accent_text_color"
    | "body_text_color"
    | "price_color"
    | "button_text_color"
    | "show_announcement"
    | "announcement_text_fr"
    | "announcement_text_ar"
    | "announcement_right_fr"
    | "announcement_right_ar"
    | "show_hero"
    | "hero_badge_fr"
    | "hero_badge_ar"
    | "hero_title_fr"
    | "hero_accent_fr"
    | "hero_title_ar"
    | "hero_accent_ar"
    | "hero_subtitle_fr"
    | "hero_subtitle_ar"
    | "hero_cta_fr"
    | "hero_cta_ar"
    | "hero_layout"
    | "show_flash_sale"
    | "flash_title_fr"
    | "flash_title_ar"
    | "flash_subtitle_fr"
    | "flash_subtitle_ar"
    | "flash_promo_code"
    | "flash_discount_label"
    | "show_trust_pillars"
    | "trust_pillars"
    | "category_label_fr"
    | "category_label_ar"
    | "category_heading_fr"
    | "category_heading_ar"
    | "grid_columns_desktop"
    | "show_product_ratings"
    | "card_cta_fr"
    | "card_cta_ar"
    | "show_spotlight"
    | "spotlight_badge_fr"
    | "spotlight_title_fr"
    | "spotlight_sub_fr"
    | "spotlight_title_ar"
    | "spotlight_sub_ar"
    | "spotlight_cta_fr"
    | "spotlight_cta_ar"
    | "show_testimonials"
    | "testimonials_title_fr"
    | "testimonials_title_ar"
    | "testimonials"
    | "show_faq"
    | "faq_title_fr"
    | "faq_title_ar"
    | "faqs"
    | "tiktok_url"
    | "phone_contact"
    | "email_contact"
    | "physical_address"
    | "google_maps_url"
    | "opening_hours_fr"
    | "opening_hours_ar"
    | "about_story_fr"
    | "about_story_ar"
    | "return_policy_fr"
    | "return_policy_ar"
    | "footer_note_fr"
    | "footer_note_ar"
  >
> & { spotlight_image_url?: string | null } {
  const uni = getStoreUniverse(
    store.theme_universe,
    store.name,
    store.primary_color
  );
  const c = store.customization || {};
  const resolvedStyle = getStoreDesignStyle(
    c.design_style,
    store.theme_universe
  );
  const freeThreshold =
    store.free_delivery_threshold && Number(store.free_delivery_threshold) > 0
      ? Number(store.free_delivery_threshold)
      : 99;

  return {
    design_style: resolvedStyle.id,
    font_latin: c.font_latin || "inter",
    font_arabic: c.font_arabic || "cairo",
    heading_font_size: c.heading_font_size || "md",
    body_font_size: c.body_font_size || "md",
    heading_style: c.heading_style || "bold",
    body_weight: c.body_weight || "normal",
    title_color: c.title_color || "",
    accent_text_color: c.accent_text_color || "",
    body_text_color: c.body_text_color || "",
    price_color: c.price_color || "",
    button_text_color: c.button_text_color || "",
    show_announcement: c.show_announcement ?? true,
    announcement_text_fr:
      c.announcement_text_fr || `Livraison offerte dès ${freeThreshold} TND`,
    announcement_text_ar:
      c.announcement_text_ar || `توصيل مجاني ابتداءً من ${freeThreshold} د.ت`,
    announcement_right_fr: c.announcement_right_fr || "Qualité garantie 100%",
    announcement_right_ar: c.announcement_right_ar || "جودة مضمونة 100%",

    show_hero: c.show_hero ?? true,
    hero_badge_fr: c.hero_badge_fr || `✦ ${store.name.toUpperCase()} ✦`,
    hero_badge_ar: c.hero_badge_ar || `✦ ${store.name} ✦`,
    hero_title_fr: c.hero_title_fr || uni.heroTitleFr,
    hero_accent_fr: c.hero_accent_fr || uni.heroAccentFr,
    hero_title_ar: c.hero_title_ar || uni.heroTitleAr,
    hero_accent_ar: c.hero_accent_ar || uni.heroAccentAr,
    hero_subtitle_fr:
      c.hero_subtitle_fr ||
      store.description ||
      `Découvrez une collection d'exception chez ${store.name}, livrée partout en Tunisie.`,
    hero_subtitle_ar:
      c.hero_subtitle_ar ||
      store.description_ar ||
      `اكتشف تشكيلة استثنائية من ${uni.sectorAr} مع التوصيل السريع لجميع ولايات تونس.`,
    hero_cta_fr: c.hero_cta_fr || "Découvrir la collection",
    hero_cta_ar: c.hero_cta_ar || "اكتشف التشكيلة",
    hero_layout: c.hero_layout || resolvedStyle.defaultHeroLayout,

    show_flash_sale: c.show_flash_sale ?? false,
    flash_title_fr:
      c.flash_title_fr || "🔥 Offre Flash Spéciale — Stock Limité !",
    flash_title_ar: c.flash_title_ar || "🔥 عرض خاص ومحدود اليوم!",
    flash_subtitle_fr:
      c.flash_subtitle_fr ||
      "Profitez d'une remise immédiate sur votre commande aujourd'hui",
    flash_subtitle_ar:
      c.flash_subtitle_ar || "استفد من تخفيض فوري عند الطلب اليوم",
    flash_promo_code: c.flash_promo_code || "",
    flash_discount_label: c.flash_discount_label || "-20%",

    show_trust_pillars: c.show_trust_pillars ?? true,
    trust_pillars:
      c.trust_pillars && c.trust_pillars.length > 0
        ? c.trust_pillars
        : DEFAULT_TRUST_PILLARS,

    category_label_fr: c.category_label_fr || "NOS CATÉGORIES",
    category_label_ar: c.category_label_ar || "تصنيفات المتجر",
    category_heading_fr: c.category_heading_fr || uni.categoryHeadingFr,
    category_heading_ar: c.category_heading_ar || uni.categoryHeadingAr,
    grid_columns_desktop: c.grid_columns_desktop || 5,
    show_product_ratings: c.show_product_ratings ?? true,
    card_cta_fr: c.card_cta_fr || "",
    card_cta_ar: c.card_cta_ar || "",

    show_spotlight: c.show_spotlight ?? true,
    spotlight_badge_fr: c.spotlight_badge_fr || `✦ ${store.name} ✦`,
    spotlight_title_fr: c.spotlight_title_fr || uni.spotlightTitleFr,
    spotlight_sub_fr: c.spotlight_sub_fr || uni.spotlightSubFr,
    spotlight_title_ar: c.spotlight_title_ar || uni.spotlightTitleAr,
    spotlight_sub_ar: c.spotlight_sub_ar || uni.spotlightSubAr,
    spotlight_cta_fr: c.spotlight_cta_fr || "Nous contacter",
    spotlight_cta_ar: c.spotlight_cta_ar || "تواصل معنا",
    spotlight_image_url: c.spotlight_image_url || null,

    show_testimonials: c.show_testimonials ?? true,
    testimonials_title_fr:
      c.testimonials_title_fr || "Avis de nos clients (4.9/5 ★)",
    testimonials_title_ar: c.testimonials_title_ar || "آراء حرفائنا (4.9/5 ★)",
    testimonials:
      c.testimonials && c.testimonials.length > 0
        ? c.testimonials
        : DEFAULT_STORE_TESTIMONIALS,

    show_faq: c.show_faq ?? true,
    faq_title_fr: c.faq_title_fr || "Questions fréquentes",
    faq_title_ar: c.faq_title_ar || "الأسئلة الشائعة",
    faqs: c.faqs && c.faqs.length > 0 ? c.faqs : DEFAULT_STORE_FAQS,

    tiktok_url: c.tiktok_url || "",
    phone_contact: c.phone_contact || "",
    email_contact: c.email_contact || "",
    physical_address: c.physical_address || "",
    google_maps_url: c.google_maps_url || "",
    opening_hours_fr: c.opening_hours_fr || "Lun - Sam : 09h00 - 20h00",
    opening_hours_ar: c.opening_hours_ar || "الإثنين - السبت: 09:00 - 20:00",
    about_story_fr: c.about_story_fr || store.description || "",
    about_story_ar: c.about_story_ar || store.description_ar || "",
    return_policy_fr:
      c.return_policy_fr ||
      "Échange garanti sous 48h après réception de votre commande.",
    return_policy_ar:
      c.return_policy_ar || "إمكانية الاستبدال مضمونة خلال 48 ساعة من الاستلام.",
    footer_note_fr:
      c.footer_note_fr ||
      `© ${new Date().getFullYear()} ${store.name} — Tous droits réservés.`,
    footer_note_ar:
      c.footer_note_ar ||
      `© ${new Date().getFullYear()} ${store.name} — جميع الحقوق محفوظة.`,
  };
}
