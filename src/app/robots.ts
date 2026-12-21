import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/** Allows search engines to crawl all public routes without advertising unlisted admin paths. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
