import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { readLocalDb } from "@/lib/local-store";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/pricing`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/login`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/register`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteConfig.url}/terms`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${siteConfig.url}/privacy`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  try {
    if (!isSupabaseConfigured()) {
      const db = readLocalDb();
      const storeRoutes: MetadataRoute.Sitemap = db.stores
        .filter((s) => s.is_active)
        .map((s) => ({
          url: `${siteConfig.url}/${s.slug}`,
          lastModified: new Date(s.created_at),
          changeFrequency: "daily" as const,
          priority: 0.8,
        }));
      return [...staticRoutes, ...storeRoutes];
    }

    const supabase = await createServerSupabaseClient();
    if (!supabase) return staticRoutes;

    const { data: stores } = await supabase
      .from("stores")
      .select("slug, created_at")
      .eq("is_active", true)
      .limit(200);

    const storeRoutes: MetadataRoute.Sitemap = (stores || []).map((s) => ({
      url: `${siteConfig.url}/${s.slug}`,
      lastModified: new Date(s.created_at),
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

    return [...staticRoutes, ...storeRoutes];
  } catch {
    return staticRoutes;
  }
}
