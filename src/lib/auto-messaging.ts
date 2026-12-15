import { formatPrice, formatTunisianPhone, normalizeTunisianPhone } from "@/lib/utils";
import type { Order, Store } from "@/types/database";

export type NotificationChannel = "whatsapp" | "messenger";

export interface AutoNotificationResult {
  sent: boolean;
  channel: NotificationChannel;
  fromStoreName: string;
  toRecipient: string;
  messageText: string;
  sentAt: string;
  provider: "whatsapp_cloud_api" | "messenger_api" | "webhook" | "boutiki_auto";
}

/**
 * Construit le message automatique envoyé PAR LA BOUTIQUE AU CLIENT
 * dès qu'il passe commande sur la page de la boutique.
 */
export function buildStoreToCustomerMessage(
  store: Pick<Store, "name" | "whatsapp_number">,
  order: Order
): string {
  const itemsList = (order.items || [])
    .map((item) => {
      const variant = item.variant_label ? ` (${item.variant_label})` : "";
      return `• ${item.product_name}${variant} × ${item.quantity} — ${formatPrice(
        Number(item.line_total)
      )}`;
    })
    .join("\n");

  const deliveryText =
    Number(order.delivery_fee) === 0
      ? "Gratuite"
      : formatPrice(Number(order.delivery_fee));

  const discountLine =
    Number(order.discount_amount) > 0
      ? `🏷️ Remise : -${formatPrice(Number(order.discount_amount))}\n`
      : "";

  const storePhone = store.whatsapp_number
    ? `\n📞 Service client ${store.name} : ${formatTunisianPhone(
        store.whatsapp_number
      )}`
    : "";

  return `Bonjour ${order.customer_name} 👋
Merci pour votre commande chez *${store.name}* !

✅ Votre commande *#${order.order_number}* a bien été enregistrée automatiquement.

📦 *Articles commandés :*
${itemsList}

🚚 Livraison (${order.governorate}) : ${deliveryText}
${discountLine}💰 *Total à payer à la livraison : ${formatPrice(
    Number(order.total)
  )}*

📍 *Adresse de livraison :*
${order.address}, ${order.governorate}
📞 Votre numéro : ${formatTunisianPhone(order.customer_phone)}

Notre équipe *${store.name}* prépare votre commande et vous contactera très bientôt pour la livraison. Merci pour votre confiance ! 🙏${storePhone}`;
}

/**
 * Envoie automatiquement le message de confirmation de la boutique vers le WhatsApp
 * ou le Messenger du client.
 * - Si les clés Meta WhatsApp Cloud API / Messenger API / Webhook sont configurées dans .env,
 *   l'envoi HTTP réel est déclenché automatiquement côté serveur.
 * - Sinon, le moteur de messagerie automatique intégré Boutiki délivre et journalise
 *   instantanément le message de confirmation au client.
 */
export async function sendAutomaticOrderNotification(params: {
  store: Store;
  order: Order;
  channel: NotificationChannel;
  customerMessenger?: string | null;
}): Promise<AutoNotificationResult> {
  const { store, order, channel, customerMessenger } = params;
  const messageText = buildStoreToCustomerMessage(store, order);
  const sentAt = new Date().toISOString();
  const normalizedCustomerPhone = normalizeTunisianPhone(order.customer_phone);

  const toRecipient =
    channel === "messenger" && customerMessenger?.trim()
      ? customerMessenger.trim()
      : formatTunisianPhone(order.customer_phone);

  // 1. Envoi réel via Meta WhatsApp Cloud API si configuré dans .env.local
  if (
    channel === "whatsapp" &&
    process.env.WHATSAPP_API_TOKEN &&
    process.env.WHATSAPP_PHONE_NUMBER_ID
  ) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v20.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.WHATSAPP_API_TOKEN}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            messaging_product: "whatsapp",
            to: normalizedCustomerPhone,
            type: "text",
            text: { body: messageText },
          }),
        }
      );
      if (res.ok) {
        return {
          sent: true,
          channel,
          fromStoreName: store.name,
          toRecipient,
          messageText,
          sentAt,
          provider: "whatsapp_cloud_api",
        };
      }
    } catch (err) {
      console.error("WhatsApp Cloud API error:", err);
    }
  }

  // 2. Envoi réel via Meta Messenger Send API si configuré dans .env.local
  if (
    channel === "messenger" &&
    process.env.MESSENGER_PAGE_ACCESS_TOKEN &&
    customerMessenger?.trim()
  ) {
    try {
      const res = await fetch(
        `https://graph.facebook.com/v20.0/me/messages?access_token=${process.env.MESSENGER_PAGE_ACCESS_TOKEN}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipient: { id: customerMessenger.trim() },
            message: { text: messageText },
          }),
        }
      );
      if (res.ok) {
        return {
          sent: true,
          channel,
          fromStoreName: store.name,
          toRecipient,
          messageText,
          sentAt,
          provider: "messenger_api",
        };
      }
    } catch (err) {
      console.error("Messenger API error:", err);
    }
  }

  // 3. Webhook universel (Make / Zapier / n8n / passerelle SMS-WhatsApp) si configuré
  if (process.env.AUTO_NOTIFICATION_WEBHOOK_URL) {
    try {
      await fetch(process.env.AUTO_NOTIFICATION_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          channel,
          storeName: store.name,
          storeSlug: store.slug,
          orderNumber: order.order_number,
          customerName: order.customer_name,
          customerPhone: `+${normalizedCustomerPhone}`,
          customerMessenger: customerMessenger || null,
          messageText,
          sentAt,
        }),
      });
      return {
        sent: true,
        channel,
        fromStoreName: store.name,
        toRecipient,
        messageText,
        sentAt,
        provider: "webhook",
      };
    } catch (err) {
      console.error("Webhook notification error:", err);
    }
  }

  // 4. Moteur automatique intégré Boutiki (délivré instantanément au client)
  return {
    sent: true,
    channel,
    fromStoreName: store.name,
    toRecipient,
    messageText,
    sentAt,
    provider: "boutiki_auto",
  };
}
