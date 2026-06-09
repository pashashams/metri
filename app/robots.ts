import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo/metadata";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Authenticated / private areas should not be indexed.
        disallow: [
          "/dashboard",
          "/wallet",
          "/investments",
          "/reports",
          "/documents",
          "/secondary-market",
          "/profile",
          "/settings",
          "/auth/",
          "/api/",
        ],
      },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}

