import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { siteConfig } from "@/config/site";

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: siteConfig.name,
      mode: isSupabaseConfigured()
        ? "supabase-production"
        : "local-multi-tenant",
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
