import type { MetadataRoute } from "next";
import { getSettings, getSafeBaseUrl } from "@/lib/settings";

export default async function robots(): Promise<MetadataRoute.Robots> {
  let baseUrl = "http://localhost:3000";
  try {
    const s = await getSettings();
    baseUrl = getSafeBaseUrl(s);
  } catch {
    // ignore
  }
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/cart", "/checkout", "/payment", "/invoice", "/api"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
