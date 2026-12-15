import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import fs from "fs";
import path from "path";
import type {
  Category,
  DeliveryZone,
  Order,
  Product,
  Profile,
  PromoCode,
  Store,
  UpgradeRequest,
} from "@/types/database";

export interface LocalUserRecord extends Profile {
  password_hash: string;
}

export interface LocalMultiTenantDb {
  users: LocalUserRecord[];
  stores: Store[];
  categories: Category[];
  products: Product[];
  promoCodes: PromoCode[];
  deliveryZones: DeliveryZone[];
  orders: Order[];
  upgradeRequests: UpgradeRequest[];
}

const DB_FILE_PATH = path.join(process.cwd(), ".boutiki-local-db.json");

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(":");
  if (!salt || !keyHex) return false;
  try {
    const derived = scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(keyHex, "hex");
    if (derived.length !== keyBuf.length) return false;
    return timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

/**
 * Base locale propre : contient uniquement le compte Admin de la plateforme.
 * Chaque vendeur crée son propre compte + sa propre boutique 100 % isolée.
 */
function buildCleanInitialDb(): LocalMultiTenantDb {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@boutiki.tn")
    .trim()
    .toLowerCase();

  const adminUser: LocalUserRecord = {
    id: "admin-platform-001",
    email: adminEmail,
    full_name: "Administrateur Boutiki",
    phone: "+21698000000",
    role: "admin",
    created_at: new Date().toISOString(),
    password_hash: hashPassword("admin1234"),
  };

  return {
    users: [adminUser],
    stores: [],
    categories: [],
    products: [],
    promoCodes: [],
    deliveryZones: [],
    orders: [],
    upgradeRequests: [],
  };
}

/**
 * Lit toujours la dernière version persistée sur disque pour éviter tout décalage
 * entre Route Handlers et Server Components Next.js.
 */
export function readLocalDb(): LocalMultiTenantDb {
  try {
    if (fs.existsSync(DB_FILE_PATH)) {
      const raw = fs.readFileSync(DB_FILE_PATH, "utf-8");
      const parsed = JSON.parse(raw) as LocalMultiTenantDb;
      if (parsed && Array.isArray(parsed.users) && Array.isArray(parsed.stores)) {
        return parsed;
      }
    }
  } catch {
    // Recrée proprement si le fichier est illisible
  }

  const initial = buildCleanInitialDb();
  writeLocalDb(initial);
  return initial;
}

export function writeLocalDb(db: LocalMultiTenantDb): void {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(db, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to persist local DB:", err);
  }
}

export function mutateLocalDb<T>(fn: (db: LocalMultiTenantDb) => T): T {
  const db = readLocalDb();
  const result = fn(db);
  writeLocalDb(db);
  return result;
}
