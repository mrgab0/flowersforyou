import type { Metadata } from "next";
import { SITE_URL, constructMetadata } from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Same-Day Flower Delivery in Houston, TX",
  description:
    "Luxury floral boutique in Houston, Texas. Rose bouquets and handcrafted arrangements with same-day delivery (30-45 min VIP, 1h priority, 3h standard) or free pickup at 6705 Fairway Dr.",
  path: "/en",
  languages: {
    "es-US": `${SITE_URL}/es`,
    "en-US": `${SITE_URL}/en`,
    "x-default": `${SITE_URL}/`,
  },
});

export { default } from "@/app/page";
