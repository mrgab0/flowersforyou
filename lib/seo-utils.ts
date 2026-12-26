import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.flowerforyoullc.com"
).replace(/\/+$/, "");

export const BUSINESS_INFO = {
  name: "Flowers For You LLC",
  shortName: "Flowers For You",
  description:
    "Boutique floral en Houston, Texas especializada en ramos de rosas, arreglos de lujo y entregas el mismo día a domicilio.",
  streetAddress: "6705 Fairway Dr.",
  addressLocality: "Houston",
  addressRegion: "TX",
  postalCode: "77087",
  addressCountry: "US",
  fullAddress: "6705 Fairway Dr., Houston, TX 77087",
  phone: "+16576988586",
  whatsapp: "16576988586",
  email: "contact@flowersforyou.com",
  priceRange: "$$",
  currency: "USD",
  logoPath: "/logo.jpg",
} as const;

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: SeoFaqItem[] = [
  {
    question: "¿Cuánto cuesta el delivery de flores en Houston y cuánto tarda?",
    answer:
      "Flowers For You LLC ofrece tres opciones de entrega en Houston, TX: Estándar en 3 horas ($25), Rápida Prioritaria en 1 hora ($35) y Express VIP en 30 a 45 minutos ($40). También puedes elegir retiro en tienda gratis en 6705 Fairway Dr., Houston, TX 77087.",
  },
  {
    question: "¿Dónde está ubicada Flowers For You LLC?",
    answer:
      "Nuestra boutique floral está ubicada en 6705 Fairway Dr., Houston, TX 77087, con cobertura de entregas a domicilio en Houston y zonas cercanas.",
  },
  {
    question: "¿Qué métodos de pago aceptan para pedidos de flores?",
    answer:
      "Actualmente aceptamos Zelle y Efectivo para pedidos en línea y retiro en tienda. Al confirmar tu orden recibirás los detalles de pago y confirmación por correo electrónico.",
  },
  {
    question: "¿Hacen entregas de arreglos florales el mismo día en Houston?",
    answer:
      "Sí. Ofrecemos entregas el mismo día en Houston con tiempos desde 30 a 45 minutos en modalidad Express VIP, 1 hora en Prioritaria y hasta 3 horas en entrega Estándar. También puedes coordinar pedidos especiales por WhatsApp al +1 (657) 698-8586.",
  },
];

export const HOME_FAQS_EN: SeoFaqItem[] = [
  {
    question: "How much is flower delivery in Houston and how fast is it?",
    answer:
      "Flowers For You LLC offers three delivery speeds in Houston, TX: Standard within 3 hours ($25), Priority Express within 1 hour ($35), and VIP Express in 30 to 45 minutes ($40). Free in-store pickup is also available at 6705 Fairway Dr., Houston, TX 77087.",
  },
  {
    question: "Where is Flowers For You LLC located?",
    answer:
      "Our floral boutique is located at 6705 Fairway Dr., Houston, TX 77087, serving Houston and nearby neighborhoods including Downtown Houston, Medical Center, Houston Heights, and Spring Branch.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "We accept Zelle and Cash for online orders and in-store pickup. After placing your order you receive payment instructions and confirmation by email.",
  },
  {
    question: "Do you offer same-day flower delivery in Houston, TX?",
    answer:
      "Yes. We provide same-day delivery across Houston starting at 30 to 45 minutes (VIP Express), 1 hour (Priority), and up to 3 hours (Standard). For custom bouquets or urgent orders, message us on WhatsApp at +1 (657) 698-8586.",
  },
];

export interface SeoProductInput {
  _id?: { toString(): string } | string;
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  description_en?: string;
  price: number;
  images?: string[];
  stock?: number;
  category?: string;
  seo?: {
    title?: string;
    description?: string;
  };
}

export interface SiteConfigInput {
  businessName?: string;
  businessPhone?: string;
  businessAddress?: string;
  seoTitle?: string;
  seoDescription?: string;
  ogImage?: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  logoUrl?: string;
}

export function toAbsoluteUrl(pathOrUrl?: string): string {
  if (!pathOrUrl) return `${SITE_URL}${BUSINESS_INFO.logoPath}`;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/**
 * Serializa JSON-LD de forma segura para insertar en <script type="application/ld+json">.
 */
export function safeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Schema Florist (subtipo de LocalBusiness/Organization) para reconocimiento de entidad y SEO local en Houston.
 */
export function getLocalBusinessSchema(config?: SiteConfigInput | null) {
  const sameAs = [
    config?.instagramUrl,
    config?.facebookUrl,
    config?.tiktokUrl,
  ].filter((url): url is string => Boolean(url && /^https?:\/\//i.test(url)));

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Florist",
    "@id": `${SITE_URL}/#florist`,
    name: config?.businessName || BUSINESS_INFO.name,
    url: SITE_URL,
    description: config?.seoDescription || BUSINESS_INFO.description,
    image: toAbsoluteUrl(config?.ogImage || config?.logoUrl || BUSINESS_INFO.logoPath),
    logo: toAbsoluteUrl(config?.logoUrl || BUSINESS_INFO.logoPath),
    telephone: config?.businessPhone || BUSINESS_INFO.phone,
    email: BUSINESS_INFO.email,
    priceRange: BUSINESS_INFO.priceRange,
    currenciesAccepted: BUSINESS_INFO.currency,
    paymentAccepted: "Zelle, Cash",
    address: {
      "@type": "PostalAddress",
      streetAddress: BUSINESS_INFO.streetAddress,
      addressLocality: BUSINESS_INFO.addressLocality,
      addressRegion: BUSINESS_INFO.addressRegion,
      postalCode: BUSINESS_INFO.postalCode,
      addressCountry: BUSINESS_INFO.addressCountry,
    },
    areaServed: {
      "@type": "City",
      name: "Houston",
      containedInPlace: {
        "@type": "State",
        name: "Texas",
      },
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: config?.businessPhone || BUSINESS_INFO.phone,
      contactType: "customer service",
      areaServed: "US",
      availableLanguage: ["Spanish", "English"],
    },
  };

  if (sameAs.length > 0) {
    schema.sameAs = sameAs;
  }

  return schema;
}

/**
 * Schema FAQPage para respuestas directas en Google y motores de búsqueda IA (GEO).
 */
export function getFaqSchema(faqs: SeoFaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

/**
 * Schema BreadcrumbList para navegación estructurada en páginas de producto.
 */
export function getBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

/**
 * Schema Product para fragmentos enriquecidos y comprensión de precios/stock por IA.
 */
export function getProductSchema(product: SeoProductInput) {
  const images = (product.images || [])
    .filter(Boolean)
    .map((img) => toAbsoluteUrl(img));

  const skuValue =
    product.sku && product.sku.trim().length > 0
      ? product.sku.trim()
      : product._id?.toString() || product.slug;

  const productUrl = `${SITE_URL}/productos/${product.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: images.length > 0 ? images : [toAbsoluteUrl(BUSINESS_INFO.logoPath)],
    description:
      product.seo?.description ||
      product.description ||
      product.description_en ||
      `${product.name} disponible con envío a domicilio en Houston, TX.`,
    sku: skuValue,
    category: product.category || "Floral Arrangement",
    brand: {
      "@type": "Brand",
      name: BUSINESS_INFO.name,
    },
    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: BUSINESS_INFO.currency,
      price: Number(product.price || 0).toFixed(2),
      itemCondition: "https://schema.org/NewCondition",
      availability:
        (product.stock ?? 1) > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: {
        "@type": "Florist",
        name: BUSINESS_INFO.name,
        url: SITE_URL,
      },
    },
  };
}

/**
 * Schema Service para páginas de entrega y servicios florales locales.
 */
export function getServiceSchema({
  name,
  description,
  url,
  serviceType,
}: {
  name: string;
  description: string;
  url: string;
  serviceType: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name,
    description,
    serviceType,
    url,
    provider: {
      "@type": "Florist",
      "@id": `${SITE_URL}/#florist`,
      name: BUSINESS_INFO.name,
      url: SITE_URL,
      telephone: BUSINESS_INFO.phone,
    },
    areaServed: {
      "@type": "City",
      name: "Houston",
      containedInPlace: {
        "@type": "State",
        name: "Texas",
      },
    },
  };
}

/**
 * Helper para generar Metadata dinámica en Next.js con canonical, OG y Twitter.
 */
export function constructMetadata({
  title,
  description,
  image,
  path = "/",
  languages,
  locale = "es_US",
}: {
  title: string;
  description: string;
  image?: string;
  path?: string;
  languages?: Record<string, string>;
  locale?: "es_US" | "en_US";
}): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath}`;
  const ogImageUrl = toAbsoluteUrl(image || BUSINESS_INFO.logoPath);

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      ...(languages ? { languages } : {}),
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BUSINESS_INFO.name,
      images: [{ url: ogImageUrl, alt: title }],
      type: "website",
      locale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImageUrl],
    },
  };
}
