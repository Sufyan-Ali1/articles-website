import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { isIndexable, site } from "@/lib/config";
export default async function robots(): Promise<MetadataRoute.Robots> {
  // Evaluate deployment policy at request time, as sitemap.ts does.
  await connection();
  return {
    rules: {
      userAgent: "*",
      ...(isIndexable
        ? { allow: "/", disallow: ["/api/"] }
        : { disallow: "/" }),
    },
    ...(isIndexable ? { sitemap: new URL("/sitemap.xml", site.url).href } : {}),
  };
}
