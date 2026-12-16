import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isAdminEmail, isSupabaseConfigured } from "@/lib/supabase/config";
import { readLocalDb } from "@/lib/local-store";
import { getDemoDb } from "@/lib/demo-data";
import {
  LOCAL_ADMIN_LOGOUT_COOKIE,
  LOCAL_ADMIN_SESSION_COOKIE,
  LOCAL_SESSION_COOKIE,
  verifyLocalSessionToken,
} from "@/lib/session-token";
import type {
  AdminAccountSummary,
  AdminStoreSummary,
  Category,
  DeliveryZone,
  Order,
  Product,
  Profile,
  PromoCode,
  Store,
  UpgradeRequest,
} from "@/types/database";

export interface PublicStorefrontData {
  store: Store;
  categories: Category[];
  products: Product[];
  deliveryZones: DeliveryZone[];
  isDemoMode: boolean;
}

export async function getPublicStoreBySlug(
  slug: string
): Promise<PublicStorefrontData | null> {
  const cleanSlug = slug.trim().toLowerCase();

  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const targetSlug = cleanSlug === "demo" ? "artisanat-aschi" : cleanSlug;
    const store = db.stores.find(
      (s) => s.slug.toLowerCase() === targetSlug && s.is_active
    );
    if (!store) {
      if (targetSlug === "artisanat-aschi") {
        const demo = getDemoDb();
        return {
          store: demo.store,
          categories: demo.categories,
          products: demo.products.filter((p) => p.is_active),
          deliveryZones: demo.deliveryZones.filter((z) => z.is_active),
          isDemoMode: true,
        };
      }
      return null;
    }

    const categories = db.categories
      .filter((c) => c.store_id === store.id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const catMap = new Map(categories.map((c) => [c.id, c]));
    const products = db.products
      .filter((p) => p.store_id === store.id && p.is_active)
      .map((p) => ({
        ...p,
        category: p.category_id ? catMap.get(p.category_id) || null : null,
      }))
      .sort((a, b) => a.sort_order - b.sort_order);

    const deliveryZones = db.deliveryZones.filter(
      (z) => z.store_id === store.id && z.is_active
    );

    return {
      store,
      categories,
      products,
      deliveryZones,
      isDemoMode: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: store } = await supabase
    .from("stores")
    .select("*")
    .eq("slug", cleanSlug)
    .eq("is_active", true)
    .single();

  if (!store) return null;

  const [categoriesRes, productsRes, zonesRes] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("store_id", store.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select(
        `
        *,
        category:categories(*),
        images:product_images(*),
        variants:product_variants(*)
      `
      )
      .eq("store_id", store.id)
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("delivery_zones")
      .select("*")
      .eq("store_id", store.id)
      .eq("is_active", true),
  ]);

  const products: Product[] = (productsRes.data || []).map((p) => ({
    ...p,
    price: Number(p.price),
    compare_at_price:
      p.compare_at_price != null ? Number(p.compare_at_price) : null,
    images: (p.images || []).sort(
      (a: { sort_order: number }, b: { sort_order: number }) =>
        a.sort_order - b.sort_order
    ),
    variants: (p.variants || []).map(
      (v: { price_adjustment: number | string }) => ({
        ...v,
        price_adjustment: Number(v.price_adjustment),
      })
    ),
  }));

  return {
    store: {
      ...store,
      default_delivery_fee: Number(store.default_delivery_fee),
      free_delivery_threshold:
        store.free_delivery_threshold != null
          ? Number(store.free_delivery_threshold)
          : null,
    },
    categories: categoriesRes.data || [],
    products,
    deliveryZones: (zonesRes.data || []).map((z) => ({
      ...z,
      fee: Number(z.fee),
    })),
    isDemoMode: false,
  };
}

export async function getPublicProductDetail(slug: string, productId: string) {
  const storefront = await getPublicStoreBySlug(slug);
  if (!storefront) return null;
  const product = storefront.products.find((p) => p.id === productId);
  if (!product) return null;
  const related = storefront.products
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  return { ...storefront, product, related };
}

export async function getPublicOrderConfirmation(
  slug: string,
  orderId: string
) {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const targetSlug = slug === "demo" ? "artisanat-aschi" : slug;
    const store = db.stores.find((s) => s.slug === targetSlug);
    if (!store) return null;
    const order = db.orders.find(
      (o) => o.id === orderId && o.store_id === store.id
    );
    if (!order) return null;
    return { store, order };
  }

  const admin = createAdminSupabaseClient();
  if (!admin) return null;

  const { data: store } = await admin
    .from("stores")
    .select("*")
    .eq("slug", slug)
    .single();
  if (!store) return null;

  const { data: order } = await admin
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("id", orderId)
    .eq("store_id", store.id)
    .single();

  if (!order) return null;
  const { ip_hash: _ignoredIpHash, ...safeOrderData } = order;
  void _ignoredIpHash;

  return {
    store: {
      ...store,
      default_delivery_fee: Number(store.default_delivery_fee),
    } as Store,
    order: {
      ...safeOrderData,
      subtotal: Number(order.subtotal),
      delivery_fee: Number(order.delivery_fee),
      discount_amount: Number(order.discount_amount),
      total: Number(order.total),
    } as Order,
  };
}

export interface VendorContext {
  user: Profile;
  store: Store | null;
  isDemoMode: boolean;
  isAdmin: boolean;
}

/**
 * Retourne STRICTEMENT le contexte du compte vendeur connecté et SA PROPRE boutique.
 * 100 % séparé de l'espace Administrateur (/admin) et des autres comptes vendeurs.
 */
export async function getVendorContext(): Promise<VendorContext | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const token = cookieStore.get(LOCAL_SESSION_COOKIE)?.value;
    const session = await verifyLocalSessionToken(token);
    if (!session || session.role === "admin") return null;

    const db = readLocalDb();
    const userRecord = db.users.find(
      (u) =>
        (u.id === session.userId ||
          u.email.toLowerCase() === session.email.toLowerCase()) &&
        u.role !== "admin"
    );
    if (!userRecord) return null;

    const store = db.stores.find((s) => s.owner_id === userRecord.id) || null;
    const { password_hash: _ignored, ...profile } = userRecord;
    void _ignored;

    return {
      user: profile,
      store,
      isDemoMode: true,
      isAdmin: false,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser) return null;

  // Use admin client (strictly scoped to authUser.id) as resilient reader so RLS hiccups never hide a vendor's own store
  const reader = createAdminSupabaseClient() || supabase;

  const [profileRes, storeRes] = await Promise.all([
    reader.from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
    reader
      .from("stores")
      .select("*")
      .eq("owner_id", authUser.id)
      .maybeSingle(),
  ]);

  const profile: Profile = profileRes.data || {
    id: authUser.id,
    email: authUser.email || "",
    full_name:
      (authUser.user_metadata?.full_name as string) ||
      authUser.email?.split("@")[0] ||
      "Vendeur",
    role: isAdminEmail(authUser.email) ? "admin" : "vendor",
    created_at: authUser.created_at,
  };

  const store: Store | null = storeRes.data
    ? {
        ...storeRes.data,
        default_delivery_fee: Number(storeRes.data.default_delivery_fee),
        free_delivery_threshold:
          storeRes.data.free_delivery_threshold != null
            ? Number(storeRes.data.free_delivery_threshold)
            : null,
      }
    : null;

  return {
    user: profile,
    store,
    isDemoMode: false,
    isAdmin: isAdminEmail(profile.email),
  };
}

/**
 * Retourne STRICTEMENT le contexte de l'Administrateur de la plateforme (/admin).
 * Totalement séparé des sessions vendeurs (/dashboard) pour permettre d'ouvrir /admin
 * et un compte vendeur en même temps sans jamais les mélanger.
 */
export async function getAdminContext(): Promise<{
  admin: Profile;
  isDemoMode: boolean;
} | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const adminToken = cookieStore.get(LOCAL_ADMIN_SESSION_COOKIE)?.value;
    const adminSession = await verifyLocalSessionToken(adminToken);
    const isValidAdminSession = adminSession?.role === "admin";
    const explicitlyLoggedOut =
      cookieStore.get(LOCAL_ADMIN_LOGOUT_COOKIE)?.value === "1";

    if (explicitlyLoggedOut && !isValidAdminSession) {
      return null;
    }

    const db = readLocalDb();
    const adminRecord =
      db.users.find((u) => u.role === "admin") || {
        id: "user-admin-boutiki",
        email: "admin@boutiki.tn",
        full_name: "Propriétaire Boutiki (Admin)",
        role: "admin" as const,
        created_at: new Date().toISOString(),
      };

    return {
      admin: {
        id: adminRecord.id,
        email: adminRecord.email,
        full_name: adminRecord.full_name,
        role: "admin",
        created_at: adminRecord.created_at,
      },
      isDemoMode: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;
  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();
  if (!authUser || !isAdminEmail(authUser.email)) return null;

  return {
    admin: {
      id: authUser.id,
      email: authUser.email || "admin@boutiki.tn",
      full_name:
        (authUser.user_metadata?.full_name as string) ||
        "Propriétaire Boutiki (Admin)",
      role: "admin",
      created_at: authUser.created_at,
    },
    isDemoMode: false,
  };
}

/**
 * Retourne UNIQUEMENT les données appartenant à `storeId` (isolation stricte par boutique).
 */
export async function getVendorDashboardData(storeId: string) {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const categories = db.categories.filter((c) => c.store_id === storeId);
    const catMap = new Map(categories.map((c) => [c.id, c]));
    const products = db.products
      .filter((p) => p.store_id === storeId)
      .map((p) => ({
        ...p,
        category: p.category_id ? catMap.get(p.category_id) || null : null,
      }));
    const orders = db.orders
      .filter((o) => o.store_id === storeId)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
    const promoCodes = db.promoCodes.filter((p) => p.store_id === storeId);
    const deliveryZones = db.deliveryZones.filter((z) => z.store_id === storeId);
    const upgradeRequests = db.upgradeRequests.filter(
      (u) => u.store_id === storeId
    );

    return {
      categories,
      products,
      orders,
      promoCodes,
      deliveryZones,
      upgradeRequests,
    };
  }

  const supabase = await createServerSupabaseClient();
  const reader = createAdminSupabaseClient() || supabase;
  if (!reader) {
    return {
      categories: [],
      products: [],
      orders: [],
      promoCodes: [],
      deliveryZones: [],
      upgradeRequests: [],
    };
  }

  const [catRes, prodRes, ordRes, promoRes, zoneRes, upgRes] = await Promise.all(
    [
      reader
        .from("categories")
        .select("*")
        .eq("store_id", storeId)
        .order("sort_order", { ascending: true }),
      reader
        .from("products")
        .select(
          "*, category:categories(*), images:product_images(*), variants:product_variants(*)"
        )
        .eq("store_id", storeId)
        .order("created_at", { ascending: false }),
      reader
        .from("orders")
        .select("*, items:order_items(*)")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false }),
      reader
        .from("promo_codes")
        .select("*")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false }),
      reader.from("delivery_zones").select("*").eq("store_id", storeId),
      reader
        .from("upgrade_requests")
        .select("*")
        .eq("store_id", storeId)
        .order("created_at", { ascending: false }),
    ]
  );

  return {
    categories: (catRes.data || []) as Category[],
    products: (prodRes.data || []).map((p) => ({
      ...p,
      price: Number(p.price),
      compare_at_price:
        p.compare_at_price != null ? Number(p.compare_at_price) : null,
      images: (p.images || []).sort(
        (a: { sort_order: number }, b: { sort_order: number }) =>
          a.sort_order - b.sort_order
      ),
    })) as Product[],
    orders: (ordRes.data || []).map((o) => ({
      ...o,
      subtotal: Number(o.subtotal),
      delivery_fee: Number(o.delivery_fee),
      discount_amount: Number(o.discount_amount),
      total: Number(o.total),
    })) as Order[],
    promoCodes: (promoRes.data || []).map((p) => ({
      ...p,
      discount_value: Number(p.discount_value),
    })) as PromoCode[],
    deliveryZones: (zoneRes.data || []).map((z) => ({
      ...z,
      fee: Number(z.fee),
    })) as DeliveryZone[],
    upgradeRequests: (upgRes.data || []) as UpgradeRequest[],
  };
}

export async function getAdminOverviewData(): Promise<{
  accounts: AdminAccountSummary[];
  stores: AdminStoreSummary[];
  upgradeRequests: UpgradeRequest[];
  totalOrders: number;
  isDemoMode: boolean;
}> {
  if (!isSupabaseConfigured()) {
    const db = readLocalDb();
    const userMap = new Map(db.users.map((u) => [u.id, u]));

    const stores: AdminStoreSummary[] = db.stores
      .map((s) => {
        const owner = userMap.get(s.owner_id);
        const ordersCount = db.orders.filter((o) => o.store_id === s.id).length;
        const productsCount = db.products.filter(
          (p) => p.store_id === s.id
        ).length;
        return {
          ...s,
          owner_email: owner?.email || "—",
          owner_name: owner?.full_name || "—",
          orders_count: ordersCount,
          products_count: productsCount,
        };
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const storeByOwnerId = new Map(stores.map((s) => [s.owner_id, s]));

    // Tous les comptes clients/vendeurs inscrits sur la plateforme (séparés du compte admin)
    const accounts: AdminAccountSummary[] = db.users
      .filter((u) => u.role !== "admin")
      .map((u) => {
        const userStore = storeByOwnerId.get(u.id) || null;
        return {
          id: u.id,
          email: u.email,
          full_name: u.full_name,
          phone: u.phone || userStore?.whatsapp_number || null,
          created_at: u.created_at,
          has_store: Boolean(userStore),
          store: userStore,
        };
      })
      .sort((a, b) => b.created_at.localeCompare(a.created_at));

    const storeMap = new Map(stores.map((s) => [s.id, s]));
    const upgradeRequests: UpgradeRequest[] = db.upgradeRequests.map((u) => {
      const st = storeMap.get(u.store_id);
      const owner = userMap.get(u.user_id);
      return {
        ...u,
        store_name: st?.name || u.store_name || "—",
        store_slug: st?.slug || u.store_slug || "",
        user_email: owner?.email || u.user_email || "—",
      };
    });

    return {
      accounts,
      stores,
      upgradeRequests,
      totalOrders: db.orders.length,
      isDemoMode: true,
    };
  }

  const admin = createAdminSupabaseClient();
  if (!admin) {
    return {
      accounts: [],
      stores: [],
      upgradeRequests: [],
      totalOrders: 0,
      isDemoMode: false,
    };
  }

  const [storesRes, profilesRes, ordersRes, productsRes, upgradesRes] =
    await Promise.all([
      admin.from("stores").select("*").order("created_at", { ascending: false }),
      admin
        .from("profiles")
        .select("id, email, full_name, phone, role, created_at")
        .order("created_at", { ascending: false }),
      admin.from("orders").select("id, store_id"),
      admin.from("products").select("id, store_id"),
      admin
        .from("upgrade_requests")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

  const profileMap = new Map((profilesRes.data || []).map((p) => [p.id, p]));

  const ordersByStore = new Map<string, number>();
  for (const o of ordersRes.data || []) {
    ordersByStore.set(o.store_id, (ordersByStore.get(o.store_id) || 0) + 1);
  }

  const productsByStore = new Map<string, number>();
  for (const p of productsRes.data || []) {
    productsByStore.set(p.store_id, (productsByStore.get(p.store_id) || 0) + 1);
  }

  const stores: AdminStoreSummary[] = (storesRes.data || []).map((s) => {
    const owner = profileMap.get(s.owner_id);
    return {
      ...s,
      default_delivery_fee: Number(s.default_delivery_fee),
      owner_email: owner?.email || "—",
      owner_name: owner?.full_name || "—",
      orders_count: ordersByStore.get(s.id) || 0,
      products_count: productsByStore.get(s.id) || 0,
    };
  });

  const storeByOwnerId = new Map(stores.map((s) => [s.owner_id, s]));

  const accounts: AdminAccountSummary[] = (profilesRes.data || [])
    .filter((p) => p.role !== "admin" && !isAdminEmail(p.email))
    .map((p) => {
      const userStore = storeByOwnerId.get(p.id) || null;
      return {
        id: p.id,
        email: p.email,
        full_name: p.full_name,
        phone: p.phone || userStore?.whatsapp_number || null,
        created_at: p.created_at,
        has_store: Boolean(userStore),
        store: userStore,
      };
    });

  const storeMap = new Map(stores.map((s) => [s.id, s]));

  const upgradeRequests: UpgradeRequest[] = (upgradesRes.data || []).map(
    (u) => {
      const st = storeMap.get(u.store_id);
      const owner = profileMap.get(u.user_id);
      return {
        ...u,
        store_name: st?.name || "—",
        store_slug: st?.slug || "",
        user_email: owner?.email || "—",
      };
    }
  );

  return {
    accounts,
    stores,
    upgradeRequests,
    totalOrders: (ordersRes.data || []).length,
    isDemoMode: false,
  };
}
