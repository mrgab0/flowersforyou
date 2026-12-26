import type { Metadata } from "next";
import { SeoLandingView } from "@/components/shop/SeoLandingView";
import { SEO_LANDINGS } from "@/lib/seo-landings";
import { constructMetadata } from "@/lib/seo-utils";

const config = SEO_LANDINGS.funeralSympathyEn;

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: config.metaTitle,
  description: config.metaDescription,
  path: config.path,
  locale: "en_US",
});

export default function FuneralSympathyFlowersHoustonPage() {
  return <SeoLandingView config={config} />;
}
