import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo-utils";

const DISALLOW_PATHS = [
  "/admin",
  "/admin/",
  "/checkout",
  "/checkout/",
  "/api/",
  "/q/",
  "/qr/",
  "/d/",
];

const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW_PATHS,
      },
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({
        userAgent,
        allow: "/",
        disallow: DISALLOW_PATHS,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
