import type { Metadata } from "next";
import { SeoLandingView } from "@/components/shop/SeoLandingView";
import { SEO_LANDINGS } from "@/lib/seo-landings";
import { constructMetadata } from "@/lib/seo-utils";

const config = SEO_LANDINGS.deliveryHoustonEs;

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: config.metaTitle,
  description: config.metaDescription,
  path: config.path,
  locale: "es_US",
  languages: config.languages,
});

export default function DeliveryHoustonPage() {
  return <SeoLandingView config={config} />;
}
