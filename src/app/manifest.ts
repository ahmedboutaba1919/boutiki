import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${siteConfig.name} — Mini-Boutique en ligne Tunisie`,
    short_name: siteConfig.name,
    description: siteConfig.descriptionFr,
    start_url: "/",
    display: "standalone",
    background_color: "#F8F9FC",
    theme_color: "#5B3CF5",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
