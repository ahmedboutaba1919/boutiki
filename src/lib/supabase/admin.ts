import { createClient } from "@supabase/supabase-js";
import { isSupabaseAdminConfigured } from "./config";

/**
 * Client Supabase Service Role (serveur uniquement).
 * Contourne RLS uniquement dans les routes API serveur sécurisées :
 * - Création de commande publique (recalcul serveur des prix)
 * - Administration globale (/admin)
 */
export function createAdminSupabaseClient() {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
