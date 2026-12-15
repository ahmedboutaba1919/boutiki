import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/dashboard",
        "/admin",
        "/api/",
        "/reset-password",
        "/*/checkout",
        "/*/order/",
      ],
    },
    sitemap: `${siteConfig.url}/sitemap.xml`,
  };
}
