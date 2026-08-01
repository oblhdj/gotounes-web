import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or non-content routes — no value in the index.
      disallow: ["/admin", "/profile", "/favorites", "/auth"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
