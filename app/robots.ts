import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo-utils";

const ALLOW_PATHS = ["/", "/api/product-image/"];

const DISALLOW_PATHS = [
  "/admin",
  "/admin/",
  "/api/",
  "/checkout",
  "/checkout/",
  "/d/",
  "/q/",
  "/qr/",
];

const BOT_GROUPS = {
  openai: ["GPTBot", "OAI-SearchBot", "ChatGPT-User"],
  anthropic: ["ClaudeBot", "Claude-SearchBot", "Claude-User", "anthropic-ai"],
  perplexity: ["PerplexityBot", "Perplexity-User"],
  google: ["Googlebot", "Googlebot-Image", "Google-Extended", "Google-InspectionTool"],
  microsoft: ["Bingbot", "BingPreview", "MSNBot"],
  apple: ["Applebot", "Applebot-Extended"],
  metaAmazonAi: [
    "Meta-ExternalAgent",
    "Meta-ExternalFetcher",
    "FacebookBot",
    "Amazonbot",
    "cohere-ai",
    "CCBot",
    "YouBot",
    "DuckDuckBot",
    "Bravebot",
    "MojeekBot",
    "KagiBot",
  ],
  regional: [
    "Yandex",
    "YandexBot",
    "YandexImages",
    "SeznamBot",
    "Qwantify",
    "NaverBot",
    "Yeti",
    "Baiduspider",
  ],
  socialPreviews: [
    "Twitterbot",
    "LinkedInBot",
    "WhatsApp",
    "Slackbot",
    "TelegramBot",
  ],
};

const ALL_ALLOWED_BOTS = Object.values(BOT_GROUPS).flat();

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      },
      ...ALL_ALLOWED_BOTS.map((userAgent) => ({
        userAgent,
        allow: ALLOW_PATHS,
        disallow: DISALLOW_PATHS,
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
