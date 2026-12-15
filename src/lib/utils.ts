import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { siteConfig } from "@/config/site";
import { DEFAULT_WHATSAPP_TEMPLATE } from "@/lib/constants";
import type { DeliveryZone, Order, Store } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Formate un prix en Dinars Tunisiens à 2 décimales (ex: 89.00 DT) */
export function formatPrice(amount: number, locale: string = "fr"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const formatted = safeAmount.toFixed(siteConfig.currency.decimals);
  const symbol =
    locale === "ar" ? siteConfig.currency.symbol : siteConfig.currency.symbol;
  return `${formatted} ${symbol}`;
}

/** Nettoie et normalise un numéro tunisien vers 216XXXXXXXX */
export function normalizeTunisianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) {
    return `216${digits}`;
  }
  if (digits.startsWith("216") && digits.length === 11) {
    return digits;
  }
  if (digits.startsWith("00216") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

/** Retourne les 8 chiffres locaux d'un téléphone tunisien */
export function extractLocalTunisianDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 8) return digits;
  if (digits.startsWith("216") && digits.length === 11) return digits.slice(3);
  if (digits.startsWith("00216") && digits.length === 13) return digits.slice(5);
  return digits;
}

/** Valide qu'un téléphone tunisien contient exactement 8 chiffres locaux */
export function isValidTunisianPhone(raw: string): boolean {
  const local = extractLocalTunisianDigits(raw);
  return /^\d{8}$/.test(local);
}

/** Formate un numéro tunisien pour affichage lisible (+216 XX XXX XXX) */
export function formatTunisianPhone(raw: string): string {
  const local = extractLocalTunisianDigits(raw);
  if (local.length !== 8) return raw;
  return `+216 ${local.slice(0, 2)} ${local.slice(2, 5)} ${local.slice(5)}`;
}

/** Transforme une chaîne en slug URL propre */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

export function isReservedSlug(slug: string): boolean {
  return (siteConfig.reservedSlugs as readonly string[]).includes(
    slug.toLowerCase()
  );
}

/** Calcule les frais de livraison côté client ou serveur */
export function calculateDeliveryFee(params: {
  store: Pick<
    Store,
    "delivery_mode" | "default_delivery_fee" | "free_delivery_threshold"
  >;
  zones: Pick<DeliveryZone, "governorate" | "fee" | "is_active">[];
  governorate: string;
  subtotal: number;
}): number {
  const { store, zones, governorate, subtotal } = params;
  if (
    store.free_delivery_threshold != null &&
    store.free_delivery_threshold > 0 &&
    subtotal >= Number(store.free_delivery_threshold)
  ) {
    return 0;
  }

  if (store.delivery_mode === "by_governorate" && governorate) {
    const matched = zones.find(
      (z) =>
        z.is_active &&
        z.governorate.toLowerCase() === governorate.toLowerCase()
    );
    if (matched) {
      return Number(matched.fee);
    }
  }

  return Number(store.default_delivery_fee || 0);
}

/** Génère le texte complet du message de confirmation de commande */
export function buildOrderMessageText(
  store: Pick<Store, "name" | "whatsapp_number" | "whatsapp_template">,
  order: Order
): string {
  const itemsText = (order.items || [])
    .map((item) => {
      const variant = item.variant_label ? ` (${item.variant_label})` : "";
      return `• ${item.product_name}${variant} x${item.quantity} — ${formatPrice(
        Number(item.line_total)
      )}`;
    })
    .join("\n");

  const discountLine =
    Number(order.discount_amount) > 0
      ? `🏷️ Remise${order.promo_code ? ` (${order.promo_code})` : ""} : -${formatPrice(
          Number(order.discount_amount)
        )}\n`
      : "";

  const noteLine = order.note?.trim() ? `📝 Note : ${order.note.trim()}\n` : "";

  const template = store.whatsapp_template?.trim() || DEFAULT_WHATSAPP_TEMPLATE;
  return template
    .replaceAll("{store_name}", store.name)
    .replaceAll("{order_number}", String(order.order_number))
    .replaceAll("{items}", itemsText)
    .replaceAll("{subtotal}", formatPrice(Number(order.subtotal)))
    .replaceAll(
      "{delivery_fee}",
      Number(order.delivery_fee) === 0
        ? "Gratuite"
        : formatPrice(Number(order.delivery_fee))
    )
    .replaceAll("{discount_line}", discountLine)
    .replaceAll("{total}", formatPrice(Number(order.total)))
    .replaceAll("{customer_name}", order.customer_name)
    .replaceAll("{customer_phone}", formatTunisianPhone(order.customer_phone))
    .replaceAll("{governorate}", order.governorate)
    .replaceAll("{address}", order.address)
    .replaceAll("{note_line}", noteLine)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Génère le lien WhatsApp pré-rempli vers le vendeur après commande */
export function buildOrderWhatsAppUrl(
  store: Pick<Store, "name" | "whatsapp_number" | "whatsapp_template">,
  order: Order
): string {
  const phone = normalizeTunisianPhone(store.whatsapp_number || "21698123456");
  const message = buildOrderMessageText(store, order);
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

/** Extrait l'identifiant de page Facebook/Messenger et génère le lien Messenger pré-rempli */
export function buildOrderMessengerUrl(
  store: Pick<
    Store,
    "name" | "slug" | "facebook_url" | "whatsapp_number" | "whatsapp_template"
  >,
  order: Order
): string {
  const message = buildOrderMessageText(store, order);
  let handle = store.slug;

  if (store.facebook_url?.trim()) {
    const raw = store.facebook_url.trim();
    try {
      if (raw.startsWith("http://") || raw.startsWith("https://")) {
        const u = new URL(raw);
        const idParam = u.searchParams.get("id");
        const cleanPath = u.pathname.replace(/^\/+|\/+$/g, "").split("/")[0];
        if (idParam) {
          handle = idParam;
        } else if (cleanPath && cleanPath !== "profile.php") {
          handle = cleanPath;
        }
      } else {
        handle = raw.replace(/^@/, "").replace(/^\/+|\/+$/g, "");
      }
    } catch {
      // keep slug fallback
    }
  }

  return `https://m.me/${encodeURIComponent(handle)}?text=${encodeURIComponent(
    message
  )}`;
}

/** Génère le lien WhatsApp complet que LA BOUTIQUE envoie AU CLIENT depuis le dashboard */
export function buildCustomerWhatsAppUrl(
  order: Pick<
    Order,
    | "customer_phone"
    | "customer_name"
    | "order_number"
    | "total"
    | "subtotal"
    | "delivery_fee"
    | "discount_amount"
    | "governorate"
    | "address"
    | "status"
    | "items"
  >,
  storeName: string
): string {
  const phone = normalizeTunisianPhone(order.customer_phone);

  const itemsLines =
    order.items && order.items.length > 0
      ? "\n\n📦 *Détail de votre commande :*\n" +
        order.items
          .map(
            (i) =>
              `• ${i.product_name}${
                i.variant_label ? ` (${i.variant_label})` : ""
              } × ${i.quantity} — ${formatPrice(Number(i.line_total))}`
          )
          .join("\n")
      : "";

  const deliveryLine =
    order.delivery_fee !== undefined
      ? `\n🚚 Livraison (${order.governorate || "Tunisie"}) : ${
          Number(order.delivery_fee) === 0
            ? "Gratuite"
            : formatPrice(Number(order.delivery_fee))
        }`
      : "";

  const addressLine = order.address
    ? `\n📍 Adresse : ${order.address}${
        order.governorate ? `, ${order.governorate}` : ""
      }`
    : "";

  const statusMessages: Record<string, string> = {
    new: `Bonjour ${order.customer_name} 👋\nIci la boutique *${storeName}*. Nous avons bien reçu votre commande *#${order.order_number}* !${itemsLines}${deliveryLine}\n💰 *Total à payer à la livraison : ${formatPrice(
      Number(order.total)
    )}*${addressLine}\n\nNous confirmons votre commande et préparons votre colis. Merci pour votre confiance ! 🙏`,
    confirmed: `Bonjour ${order.customer_name} 👋\nIci la boutique *${storeName}*. Votre commande *#${order.order_number}* est *confirmée* et en cours de préparation ! ✅${itemsLines}${deliveryLine}\n💰 *Total à payer à la livraison : ${formatPrice(
      Number(order.total)
    )}*${addressLine}\n\nNous vous tiendrons informé(e) dès son expédition.`,
    shipped: `Bonjour ${order.customer_name} 🚚\nBonne nouvelle ! Votre commande *#${order.order_number}* chez *${storeName}* a été *expédiée*.${itemsLines}\n💰 *Montant à préparer à la livraison : ${formatPrice(
      Number(order.total)
    )}*${addressLine}\n\nLe livreur vous contactera par téléphone très bientôt.`,
    delivered: `Bonjour ${order.customer_name} 🎉\nMerci pour votre achat chez *${storeName}* (commande *#${order.order_number}*). Nous espérons que vos articles vous plaisent ! À très bientôt.`,
    returned: `Bonjour ${order.customer_name},\nIci la boutique *${storeName}* concernant le retour de votre commande *#${order.order_number}*.`,
    cancelled: `Bonjour ${order.customer_name},\nIci la boutique *${storeName}*. Votre commande *#${order.order_number}* a été annulée. N'hésitez pas à nous contacter si besoin.`,
  };

  const text = statusMessages[order.status] || statusMessages.new;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Compression d'image côté client via Canvas HTML5 avant upload */
export async function compressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.82
): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const compressedName = file.name.replace(/\.[^.]+$/, "") + ".webp";
          resolve(
            new File([blob], compressedName, {
              type: "image/webp",
              lastModified: Date.now(),
            })
          );
        },
        "image/webp",
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || "")
    .join("");
}

export function formatShortDate(iso: string, locale: string = "fr"): string {
  try {
    return new Intl.DateTimeFormat(locale === "ar" ? "ar-TN" : "fr-TN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export interface SubscriptionStatus {
  mode: "pro_active" | "pro_expired" | "trial_active" | "trial_expired";
  daysLeft: number;
  endDateIso: string | null;
  isExpired: boolean;
  isPro: boolean;
  progressPercent: number;
}

/**
 * Calcule l'état logique de l'abonnement d'une boutique :
 * - Essai gratuit de 15 jours à la création du compte
 * - Puis passage à l'abonnement Pro payant (25 DT/mois)
 */
export function getSubscriptionStatus(
  store: Pick<Store, "plan" | "trial_ends_at" | "plan_expires_at" | "created_at">
): SubscriptionStatus {
  const now = Date.now();
  const dayMs = 1000 * 60 * 60 * 24;

  if (store.plan === "pro") {
    if (!store.plan_expires_at) {
      return {
        mode: "pro_active",
        daysLeft: 30,
        endDateIso: null,
        isExpired: false,
        isPro: true,
        progressPercent: 100,
      };
    }
    const endMs = new Date(store.plan_expires_at).getTime();
    const diff = endMs - now;
    const daysLeft = Math.max(0, Math.ceil(diff / dayMs));
    return {
      mode: diff > 0 ? "pro_active" : "pro_expired",
      daysLeft,
      endDateIso: store.plan_expires_at,
      isExpired: diff <= 0,
      isPro: diff > 0,
      progressPercent: Math.min(100, Math.max(0, Math.round((daysLeft / 30) * 100))),
    };
  }

  // Essai gratuit 15 jours par défaut
  const trialEndMs = store.trial_ends_at
    ? new Date(store.trial_ends_at).getTime()
    : new Date(store.created_at).getTime() +
      siteConfig.plans.free.trialDays * dayMs;
  const diff = trialEndMs - now;
  const daysLeft = Math.max(0, Math.ceil(diff / dayMs));
  const totalTrial = siteConfig.plans.free.trialDays;

  return {
    mode: diff > 0 ? "trial_active" : "trial_expired",
    daysLeft,
    endDateIso: new Date(trialEndMs).toISOString(),
    isExpired: diff <= 0,
    isPro: false,
    progressPercent: Math.min(
      100,
      Math.max(0, Math.round((daysLeft / totalTrial) * 100))
    ),
  };
}
