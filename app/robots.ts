import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Authenticated / private areas should not be indexed. The customer
        // web app lives under /app/*; legacy paths still redirect there.
        disallow: [
          "/app/",
          "/dashboard",
          "/wallet",
          "/investments",
          "/reports",
          "/documents",
          "/secondary-market",
          "/profile",
          "/settings",
          "/kyc",
          "/auth/",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}

