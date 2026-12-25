import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabaseMode = isSupabaseConfigured();
  let database: "local" | "ok" | "unreachable" = supabaseMode ? "ok" : "local";

  if (supabaseMode) {
    try {
      const client =
        createAdminSupabaseClient() || (await createServerSupabaseClient());
      if (client) {
        const { error } = await client.from("stores").select("id").limit(1);
        if (error) {
          database = "unreachable";
        }
      }
    } catch {
      database = "unreachable";
    }
  }

  return NextResponse.json(
    {
      status: database === "unreachable" ? "degraded" : "ok",
      service: siteConfig.name,
      mode: supabaseMode ? "supabase-production" : "local-multi-tenant",
      database,
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
