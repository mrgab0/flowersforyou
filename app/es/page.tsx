import type { Metadata } from "next";
import { SITE_URL, constructMetadata } from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Florería en Houston, TX y Entregas el Mismo Día",
  description:
    "Boutique floral en Houston, Texas. Ramos de rosas, arreglos de lujo y delivery el mismo día en 30-45 min, 1h o 3h. Retiro gratis en 6705 Fairway Dr.",
  path: "/es",
  languages: {
    "es-US": `${SITE_URL}/es`,
    "en-US": `${SITE_URL}/en`,
    "x-default": `${SITE_URL}/`,
  },
});

export { default } from "@/app/page";
