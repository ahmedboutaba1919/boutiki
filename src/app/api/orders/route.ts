import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { createOrderSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  calculateDeliveryFee,
  normalizeTunisianPhone,
} from "@/lib/utils";
import { sendAutomaticOrderNotification } from "@/lib/auto-messaging";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { mutateLocalDb } from "@/lib/local-store";
import type { DeliveryZone, Order, OrderItem, Product, Store } from "@/types/database";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message || "Données de commande invalides",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const normalizedPhone = normalizeTunisianPhone(input.customerPhone);

    // Anti-spam : limite par IP (8/15min) et par téléphone (5/15min)
    const forwarded = request.headers.get("x-forwarded-for") || "local";
    const ip = forwarded.split(",")[0].trim();
    const ipHash = createHash("sha256").update(ip).digest("hex").slice(0, 16);

    const ipLimit = checkRateLimit(`order:ip:${ipHash}`, 8, 15 * 60 * 1000);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        { error: "Trop de tentatives. Veuillez réessayer dans quelques minutes." },
        { status: 429 }
      );
    }

    const phoneLimit = checkRateLimit(
      `order:phone:${normalizedPhone}`,
      5,
      15 * 60 * 1000
    );
    if (!phoneLimit.allowed) {
      return NextResponse.json(
        {
          error:
            "Plusieurs commandes récentes avec ce numéro. Contactez le vendeur sur WhatsApp.",
        },
        { status: 429 }
      );
    }

    // ==================== MODE LOCAL MULTI-UTILISATEURS ====================
    if (!isSupabaseConfigured()) {
      const result = mutateLocalDb((db) => {
        const targetSlug =
          input.storeSlug === "demo" ? "artisanat-aschi" : input.storeSlug;
        const store = db.stores.find(
          (s) => s.slug === targetSlug && s.is_active
        );
        if (!store) {
          return { error: "Boutique introuvable", status: 404 as const };
        }

        const storeProducts = db.products.filter(
          (p) => p.store_id === store.id && p.is_active
        );
        const computedItems: OrderItem[] = [];
        let subtotal = 0;

        for (const reqItem of input.items) {
          const product = storeProducts.find((p) => p.id === reqItem.productId);
          if (!product) {
            return {
              error: "Un produit du panier n'est plus disponible",
              status: 400 as const,
            };
          }

          if (
            product.track_stock &&
            product.stock != null &&
            product.stock < reqItem.quantity
          ) {
            return {
              error: `Stock insuffisant pour "${product.name}"`,
              status: 400 as const,
            };
          }

          let unitPrice = Number(product.price);
          let variantLabel: string | null = null;
          if (reqItem.variantId) {
            const variant = (product.variants || []).find(
              (v) => v.id === reqItem.variantId
            );
            if (variant) {
              unitPrice += Number(variant.price_adjustment || 0);
              variantLabel = `${variant.name}: ${variant.value}`;
            }
          }

          const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
          subtotal = Number((subtotal + lineTotal).toFixed(2));

          computedItems.push({
            id: `oi-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            store_id: store.id,
            order_id: "",
            product_id: product.id,
            product_name: product.name,
            product_image: product.images?.[0]?.url || null,
            variant_label: variantLabel,
            unit_price: unitPrice,
            quantity: reqItem.quantity,
            line_total: lineTotal,
          });

          if (product.track_stock && product.stock != null) {
            product.stock = Math.max(0, product.stock - reqItem.quantity);
          }
        }

        let discountAmount = 0;
        let appliedCode: string | null = null;
        if (input.promoCode && store.plan === "pro") {
          const promo = db.promoCodes.find(
            (p) =>
              p.store_id === store.id &&
              p.code.toUpperCase() === input.promoCode.toUpperCase() &&
              p.is_active &&
              (!p.expires_at || new Date(p.expires_at) >= new Date()) &&
              (p.max_uses == null || p.uses_count < p.max_uses)
          );
          if (promo) {
            discountAmount =
              promo.discount_type === "percentage"
                ? Math.min(
                    subtotal,
                    Number(((subtotal * promo.discount_value) / 100).toFixed(2))
                  )
                : Math.min(subtotal, Number(promo.discount_value.toFixed(2)));
            promo.uses_count += 1;
            appliedCode = promo.code;
          }
        }

        const storeZones = db.deliveryZones.filter(
          (z) => z.store_id === store.id
        );
        const deliveryFee = calculateDeliveryFee({
          store,
          zones: storeZones,
          governorate: input.governorate,
          subtotal,
        });

        const total = Math.max(
          0,
          Number((subtotal - discountAmount + deliveryFee).toFixed(2))
        );

        store.order_counter += 1;
        const orderId = `ord-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 5)}`;
        const newOrder: Order = {
          id: orderId,
          store_id: store.id,
          order_number: store.order_counter,
          customer_name: input.customerName,
          customer_phone: `+${normalizedPhone}`,
          governorate: input.governorate,
          address: input.address,
          note: input.note || "",
          status: "new",
          subtotal,
          delivery_fee: deliveryFee,
          discount_amount: discountAmount,
          total,
          promo_code: appliedCode,
          notification_channel: input.notificationChannel,
          customer_messenger: input.customerMessenger || null,
          created_at: new Date().toISOString(),
          items: computedItems.map((it) => ({ ...it, order_id: orderId })),
        };

        db.orders.unshift(newOrder);
        return { store, order: newOrder };
      });

      if ("error" in result) {
        return NextResponse.json(
          { error: result.error },
          { status: result.status }
        );
      }

      // Envoi AUTOMATIQUE du message de la boutique vers le WhatsApp ou Messenger du client
      const autoNotification = await sendAutomaticOrderNotification({
        store: result.store,
        order: result.order,
        channel: input.notificationChannel,
        customerMessenger: input.customerMessenger,
      });

      mutateLocalDb((db) => {
        const ord = db.orders.find((o) => o.id === result.order.id);
        if (ord) {
          ord.auto_message_text = autoNotification.messageText;
          ord.auto_message_sent_at = autoNotification.sentAt;
        }
      });

      result.order.auto_message_text = autoNotification.messageText;
      result.order.auto_message_sent_at = autoNotification.sentAt;

      return NextResponse.json({
        order: result.order,
        autoNotification,
      });
    }

    // ==================== MODE SUPABASE PRODUCTION ====================
    const admin = createAdminSupabaseClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Configuration serveur Supabase manquante" },
        { status: 503 }
      );
    }

    const { data: storeRow, error: storeErr } = await admin
      .from("stores")
      .select("*")
      .eq("slug", input.storeSlug)
      .eq("is_active", true)
      .single();

    if (storeErr || !storeRow) {
      return NextResponse.json({ error: "Boutique introuvable" }, { status: 404 });
    }

    const store: Store = {
      ...storeRow,
      default_delivery_fee: Number(storeRow.default_delivery_fee),
      free_delivery_threshold:
        storeRow.free_delivery_threshold != null
          ? Number(storeRow.free_delivery_threshold)
          : null,
    };

    const productIds = Array.from(new Set(input.items.map((i) => i.productId)));
    const { data: dbProducts, error: prodErr } = await admin
      .from("products")
      .select("*, images:product_images(*), variants:product_variants(*)")
      .eq("store_id", store.id)
      .eq("is_active", true)
      .in("id", productIds);

    if (prodErr || !dbProducts || dbProducts.length === 0) {
      return NextResponse.json(
        { error: "Certains produits ne sont plus disponibles" },
        { status: 400 }
      );
    }

    const productMap = new Map<string, Product>(
      dbProducts.map((p) => [p.id, p as Product])
    );

    let subtotal = 0;
    const preparedItems: Omit<OrderItem, "id" | "order_id">[] = [];
    const stockUpdates: { id: string; nextStock: number }[] = [];

    for (const reqItem of input.items) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: "Produit introuvable ou inactif" },
          { status: 400 }
        );
      }

      if (
        product.track_stock &&
        product.stock != null &&
        product.stock < reqItem.quantity
      ) {
        return NextResponse.json(
          { error: `Stock insuffisant pour "${product.name}"` },
          { status: 400 }
        );
      }

      let unitPrice = Number(product.price);
      let variantLabel: string | null = null;

      if (reqItem.variantId) {
        const variant = (product.variants || []).find(
          (v) => v.id === reqItem.variantId
        );
        if (!variant) {
          return NextResponse.json(
            { error: `Variante invalide pour "${product.name}"` },
            { status: 400 }
          );
        }
        unitPrice += Number(variant.price_adjustment || 0);
        variantLabel = `${variant.name}: ${variant.value}`;
      }

      const lineTotal = Number((unitPrice * reqItem.quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      const sortedImages = [...(product.images || [])].sort(
        (a, b) => a.sort_order - b.sort_order
      );

      preparedItems.push({
        store_id: store.id,
        product_id: product.id,
        product_name: product.name,
        product_image: sortedImages[0]?.url || null,
        variant_label: variantLabel,
        unit_price: unitPrice,
        quantity: reqItem.quantity,
        line_total: lineTotal,
      });

      if (product.track_stock && product.stock != null) {
        stockUpdates.push({
          id: product.id,
          nextStock: Math.max(0, product.stock - reqItem.quantity),
        });
      }
    }

    const { data: zoneRows } = await admin
      .from("delivery_zones")
      .select("*")
      .eq("store_id", store.id)
      .eq("is_active", true);

    const deliveryFee = calculateDeliveryFee({
      store,
      zones: (zoneRows || []) as DeliveryZone[],
      governorate: input.governorate,
      subtotal,
    });

    let discountAmount = 0;
    let appliedCode: string | null = null;
    let promoIdToIncrement: string | null = null;

    if (input.promoCode && store.plan === "pro") {
      const cleanCode = input.promoCode.trim().toUpperCase();
      const { data: promo } = await admin
        .from("promo_codes")
        .select("*")
        .eq("store_id", store.id)
        .eq("code", cleanCode)
        .eq("is_active", true)
        .maybeSingle();

      if (
        promo &&
        (!promo.expires_at || new Date(promo.expires_at) >= new Date()) &&
        (promo.max_uses == null || promo.uses_count < promo.max_uses)
      ) {
        const val = Number(promo.discount_value);
        discountAmount =
          promo.discount_type === "percentage"
            ? Math.min(subtotal, Number(((subtotal * val) / 100).toFixed(2)))
            : Math.min(subtotal, Number(val.toFixed(2)));
        appliedCode = promo.code;
        promoIdToIncrement = promo.id;
      }
    }

    const total = Math.max(
      0,
      Number((subtotal - discountAmount + deliveryFee).toFixed(2))
    );

    const { data: nextNumData, error: rpcErr } = await admin.rpc(
      "next_store_order_number",
      { p_store_id: store.id }
    );

    const orderNumber =
      !rpcErr && typeof nextNumData === "number"
        ? nextNumData
        : store.order_counter + 1;

    const { data: createdOrder, error: orderErr } = await admin
      .from("orders")
      .insert({
        store_id: store.id,
        order_number: orderNumber,
        customer_name: input.customerName,
        customer_phone: `+${normalizedPhone}`,
        governorate: input.governorate,
        address: input.address,
        note: input.note || "",
        status: "new",
        subtotal,
        delivery_fee: deliveryFee,
        discount_amount: discountAmount,
        total,
        promo_code: appliedCode,
        ip_hash: ipHash,
      })
      .select()
      .single();

    if (orderErr || !createdOrder) {
      return NextResponse.json(
        { error: "Impossible d'enregistrer la commande" },
        { status: 500 }
      );
    }

    const { data: createdItems } = await admin
      .from("order_items")
      .insert(
        preparedItems.map((it) => ({
          ...it,
          order_id: createdOrder.id,
        }))
      )
      .select();

    if (promoIdToIncrement) {
      await admin.rpc("increment_promo_usage", {
        p_promo_id: promoIdToIncrement,
      });
    }

    for (const upd of stockUpdates) {
      await admin
        .from("products")
        .update({ stock: upd.nextStock })
        .eq("id", upd.id);
    }

    const fullOrder: Order = {
      ...createdOrder,
      subtotal: Number(createdOrder.subtotal),
      delivery_fee: Number(createdOrder.delivery_fee),
      discount_amount: Number(createdOrder.discount_amount),
      total: Number(createdOrder.total),
      notification_channel: input.notificationChannel,
      customer_messenger: input.customerMessenger || null,
      items: (createdItems || []) as OrderItem[],
    };

    // Envoi AUTOMATIQUE du message de la boutique vers le WhatsApp ou Messenger du client
    const autoNotification = await sendAutomaticOrderNotification({
      store,
      order: fullOrder,
      channel: input.notificationChannel,
      customerMessenger: input.customerMessenger,
    });

    fullOrder.auto_message_text = autoNotification.messageText;
    fullOrder.auto_message_sent_at = autoNotification.sentAt;

    return NextResponse.json({
      order: fullOrder,
      autoNotification,
    });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Une erreur serveur est survenue lors de la commande" },
      { status: 500 }
    );
  }
}
