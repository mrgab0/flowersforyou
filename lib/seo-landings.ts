import { SITE_URL, type SeoFaqItem } from "@/lib/seo-utils";

export interface SeoLandingConfig {
  path: string;
  locale: "es" | "en";
  metaTitle: string;
  metaDescription: string;
  serviceType: string;
  eyebrow: string;
  h1: string;
  intro: string;
  ctaLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  highlightsTitle: string;
  highlights: Array<{ label: string; value: string; note: string }>;
  areasTitle: string;
  areas: string[];
  zipCodes: string[];
  catalogTitle: string;
  categoryKeywords: string[];
  faqsTitle: string;
  faqs: SeoFaqItem[];
  relatedLinks: Array<{ label: string; href: string }>;
  languages?: Record<string, string>;
}

const HOUSTON_ZIPS = [
  "77087",
  "77002",
  "77008",
  "77015",
  "77024",
  "77030",
  "77056",
  "77057",
  "77070",
  "77077",
  "77079",
  "77084",
  "77092",
];

const DELIVERY_HIGHLIGHTS_ES = [
  { label: "Entrega Estándar (3 horas)", value: "$25.00 USD", note: "Envío regular garantizado en Houston, TX." },
  { label: "Entrega Rápida Prioritaria (1 hora)", value: "$35.00 USD", note: "Despacho prioritario desde nuestra boutique." },
  { label: "Entrega Express VIP (30 – 45 min)", value: "$40.00 USD", note: "La opción más rápida para sorpresas urgentes." },
  { label: "Retiro en Tienda", value: "Gratis ($0.00)", note: "6705 Fairway Dr., Houston, TX 77087." },
];

const DELIVERY_HIGHLIGHTS_EN = [
  { label: "Standard Delivery (3 hours)", value: "$25.00 USD", note: "Reliable regular delivery across Houston, TX." },
  { label: "Priority Delivery (1 hour)", value: "$35.00 USD", note: "Fast-tracked dispatch from our boutique." },
  { label: "VIP Express Delivery (30 – 45 min)", value: "$40.00 USD", note: "Fastest option for urgent same-day gifts." },
  { label: "In-Store Pickup", value: "Free ($0.00)", note: "6705 Fairway Dr., Houston, TX 77087." },
];

export const SEO_LANDINGS: Record<string, SeoLandingConfig> = {
  deliveryHoustonEs: {
    path: "/delivery-houston",
    locale: "es",
    metaTitle: "Florería en Houston, TX | Flores a Domicilio y Ramos Buchones",
    metaDescription:
      "Flores a domicilio en Houston, TX desde $25 con entrega el mismo día (30-45 min VIP, 1h prioritaria o 3h estándar). Retiro gratis en 6705 Fairway Dr.",
    serviceType: "Flower Delivery Service",
    eyebrow: "Florería en Houston, TX · Mismo Día",
    h1: "Flores a Domicilio en Houston, TX",
    intro:
      "En Flowers For You LLC preparamos arreglos de flores y ramos buchones en nuestra boutique de 6705 Fairway Dr., Houston, TX 77087 con entrega el mismo día a domicilio y retiro gratis en tienda.",
    ctaLabel: "Ver arreglos disponibles",
    secondaryCtaLabel: "Pedir por WhatsApp",
    secondaryCtaHref: "https://wa.me/16576988586",
    highlightsTitle: "Precios y tiempos de delivery en Houston",
    highlights: DELIVERY_HIGHLIGHTS_ES,
    areasTitle: "Zonas y códigos postales que atendemos en Houston",
    areas: [
      "Downtown Houston",
      "Texas Medical Center",
      "Houston Methodist Hospital",
      "Houston Heights",
      "Spring Branch",
      "Southeast Houston (77087)",
    ],
    zipCodes: HOUSTON_ZIPS,
    catalogTitle: "Arreglos y ramos listos para envío en Houston",
    categoryKeywords: [],
    faqsTitle: "Preguntas sobre entregas de flores en Houston",
    faqs: [
      {
        question: "¿Cuánto cuesta enviar flores a domicilio en Houston, TX?",
        answer:
          "El envío estándar (3 horas) cuesta $25, la entrega rápida prioritaria (1 hora) cuesta $35 y el servicio Express VIP (30 a 45 minutos) cuesta $40. El retiro en tienda en 6705 Fairway Dr., Houston, TX 77087 es gratis.",
      },
      {
        question: "¿Entregan ramos buchones y arreglos de flores el mismo día?",
        answer:
          "Sí. Todos los arreglos disponibles en catálogo pueden entregarse el mismo día en Houston según la modalidad de delivery que elijas al finalizar tu pedido.",
      },
      {
        question: "¿Qué métodos de pago aceptan?",
        answer:
          "Aceptamos Zelle y Efectivo tanto para pedidos con envío a domicilio como para retiro en tienda.",
      },
    ],
    relatedLinks: [
      { label: "Inicio / Catálogo completo", href: "/" },
      { label: "Same-Day Flower Delivery Houston (EN)", href: "/en/same-day-flower-delivery-houston" },
      { label: "Roses Delivery Houston (EN)", href: "/en/roses-delivery-houston" },
      { label: "Funeral & Sympathy Flowers (EN)", href: "/en/funeral-sympathy-flowers-houston" },
    ],
    languages: {
      "es-US": `${SITE_URL}/delivery-houston`,
      "en-US": `${SITE_URL}/en/same-day-flower-delivery-houston`,
      "x-default": `${SITE_URL}/en/same-day-flower-delivery-houston`,
    },
  },

  sameDayDeliveryEn: {
    path: "/en/same-day-flower-delivery-houston",
    locale: "en",
    metaTitle: "Same-Day Flower Delivery Houston, TX | Express 30–45 Min",
    metaDescription:
      "Fast same-day flower delivery in Houston, TX from $25. Choose 3-hour Standard, 1-hour Priority, or 30–45 min VIP Express. Free pickup at 6705 Fairway Dr.",
    serviceType: "Same-Day Flower Delivery",
    eyebrow: "Houston Florist · Same-Day Delivery",
    h1: "Same-Day Flower Delivery in Houston, TX",
    intro:
      "Flowers For You LLC delivers fresh hand-crafted bouquets and luxury floral arrangements across Houston, Texas the same day—with VIP Express options in 30 to 45 minutes and free pickup at 6705 Fairway Dr., Houston, TX 77087.",
    ctaLabel: "Shop available bouquets",
    secondaryCtaLabel: "Order via WhatsApp",
    secondaryCtaHref: "https://wa.me/16576988586",
    highlightsTitle: "Same-day delivery rates & turnaround times",
    highlights: DELIVERY_HIGHLIGHTS_EN,
    areasTitle: "Houston neighborhoods & ZIP codes served",
    areas: [
      "Downtown Houston",
      "Texas Medical Center",
      "Houston Methodist Hospital",
      "Houston Heights",
      "Spring Branch",
      "Southeast Houston (77087)",
    ],
    zipCodes: HOUSTON_ZIPS,
    catalogTitle: "Popular arrangements ready for same-day delivery",
    categoryKeywords: [],
    faqsTitle: "Same-day delivery FAQ",
    faqs: [
      {
        question: "How fast is same-day flower delivery in Houston?",
        answer:
          "We offer three speeds: Standard within 3 hours ($25), Priority within 1 hour ($35), and VIP Express in 30 to 45 minutes ($40). Free pickup is available at 6705 Fairway Dr., Houston, TX 77087.",
      },
      {
        question: "Do you deliver to Texas Medical Center and Houston Methodist Hospital?",
        answer:
          "Yes. We deliver flowers to Downtown Houston, Texas Medical Center, Houston Methodist Hospital, Houston Heights, Spring Branch, and ZIP codes including 77087, 77030, 77002, 77008, 77056, and 77057.",
      },
      {
        question: "Which payment methods can I use?",
        answer:
          "We currently accept Zelle and Cash for online orders and in-store pickup. Order confirmation and instructions are sent by email immediately after checkout.",
      },
    ],
    relatedLinks: [
      { label: "Houston Florist Home (EN)", href: "/en" },
      { label: "Roses Delivery Houston", href: "/en/roses-delivery-houston" },
      { label: "Funeral & Sympathy Flowers", href: "/en/funeral-sympathy-flowers-houston" },
      { label: "Flores a Domicilio Houston (ES)", href: "/delivery-houston" },
    ],
    languages: {
      "es-US": `${SITE_URL}/delivery-houston`,
      "en-US": `${SITE_URL}/en/same-day-flower-delivery-houston`,
      "x-default": `${SITE_URL}/en/same-day-flower-delivery-houston`,
    },
  },

  rosesDeliveryEn: {
    path: "/en/roses-delivery-houston",
    locale: "en",
    metaTitle: "Roses Delivery Houston, TX | Luxury Rose Bouquets",
    metaDescription:
      "Order roses delivery in Houston, TX. Luxury rose bouquets handcrafted fresh with same-day delivery in 30–45 min, 1h, or 3h—plus free pickup at 6705 Fairway Dr.",
    serviceType: "Rose Bouquet Delivery",
    eyebrow: "Roses Delivery · Houston, TX",
    h1: "Roses Delivery in Houston, TX",
    intro:
      "Surprise someone today with fresh luxury rose bouquets delivered anywhere in Houston, TX. From classic red roses to grand statement arrangements, every bouquet is designed to order and eligible for same-day delivery.",
    ctaLabel: "Browse rose bouquets",
    secondaryCtaLabel: "Custom rose order on WhatsApp",
    secondaryCtaHref: "https://wa.me/16576988586",
    highlightsTitle: "Delivery options for rose bouquets",
    highlights: DELIVERY_HIGHLIGHTS_EN,
    areasTitle: "Popular rose delivery areas in Houston",
    areas: [
      "Downtown Houston",
      "Houston Heights",
      "Texas Medical Center",
      "Spring Branch",
      "Galleria / 77056 & 77057",
      "Southeast Houston (77087)",
    ],
    zipCodes: HOUSTON_ZIPS,
    catalogTitle: "Rose bouquets & floral arrangements",
    categoryKeywords: ["rose", "rosa", "bouquet", "ramo", "buchon"],
    faqsTitle: "Roses delivery FAQ",
    faqs: [
      {
        question: "Can I get roses delivered the same day in Houston, TX?",
        answer:
          "Yes. Roses can be delivered the same day across Houston in 3 hours ($25), 1 hour ($35), or 30 to 45 minutes with VIP Express ($40). Free pickup is available at 6705 Fairway Dr., Houston, TX 77087.",
      },
      {
        question: "Can I customize the number of roses or add chocolates and extras?",
        answer:
          "Yes. Many bouquets support add-ons directly on the product page, and you can also request custom stem counts or colors via WhatsApp at +1 (657) 698-8586.",
      },
      {
        question: "Do you sell large luxury bouquets?",
        answer:
          "Yes. We specialize in boutique luxury rose arrangements and statement bouquets prepared fresh in Houston.",
      },
    ],
    relatedLinks: [
      { label: "Houston Florist Home (EN)", href: "/en" },
      { label: "Same-Day Flower Delivery", href: "/en/same-day-flower-delivery-houston" },
      { label: "Funeral & Sympathy Flowers", href: "/en/funeral-sympathy-flowers-houston" },
      { label: "Ver catálogo en Español", href: "/es" },
    ],
  },

  funeralSympathyEn: {
    path: "/en/funeral-sympathy-flowers-houston",
    locale: "en",
    metaTitle: "Funeral & Sympathy Flowers Delivery Houston, TX",
    metaDescription:
      "Thoughtful funeral flower arrangements and sympathy flowers delivery in Houston, TX. Prompt same-day delivery with Zelle & Cash payments. Call +1 (657) 698-8586.",
    serviceType: "Funeral & Sympathy Flower Delivery",
    eyebrow: "Sympathy & Funeral Florist · Houston, TX",
    h1: "Funeral & Sympathy Flowers Delivery in Houston, TX",
    intro:
      "Flowers For You LLC provides respectful, freshly arranged funeral and sympathy flowers delivered across Houston, Texas. Reach our team quickly for same-day service to homes, churches, or memorial venues.",
    ctaLabel: "View arrangements",
    secondaryCtaLabel: "Coordinate urgent delivery on WhatsApp",
    secondaryCtaHref: "https://wa.me/16576988586",
    highlightsTitle: "Same-day sympathy delivery rates",
    highlights: DELIVERY_HIGHLIGHTS_EN,
    areasTitle: "Areas served for sympathy & hospital deliveries",
    areas: [
      "Texas Medical Center",
      "Houston Methodist Hospital",
      "Downtown Houston",
      "Houston Heights",
      "Spring Branch",
      "Southeast Houston (77087)",
    ],
    zipCodes: HOUSTON_ZIPS,
    catalogTitle: "Floral arrangements available for sympathy & tributes",
    categoryKeywords: ["white", "blanca", "condol", "funer", "sympath", "lirio", "lily"],
    faqsTitle: "Funeral & sympathy flowers FAQ",
    faqs: [
      {
        question: "Do you offer same-day sympathy flowers delivery in Houston?",
        answer:
          "Yes. We deliver sympathy flowers and tribute arrangements the same day in Houston within 3 hours ($25), 1 hour ($35), or 30 to 45 minutes via VIP Express ($40). For custom funeral tributes, contact us directly on WhatsApp at +1 (657) 698-8586.",
      },
      {
        question: "Can you deliver sympathy flowers to Houston hospitals or residences?",
        answer:
          "Yes. We serve Houston residences, memorial venues, Texas Medical Center, and Houston Methodist Hospital. Please include the recipient name, venue, and delivery notes at checkout.",
      },
      {
        question: "What payment options are available?",
        answer:
          "We accept Zelle and Cash for all online orders and in-store pickups at 6705 Fairway Dr., Houston, TX 77087.",
      },
    ],
    relatedLinks: [
      { label: "Houston Florist Home (EN)", href: "/en" },
      { label: "Same-Day Flower Delivery", href: "/en/same-day-flower-delivery-houston" },
      { label: "Roses Delivery Houston", href: "/en/roses-delivery-houston" },
      { label: "Flores a Domicilio Houston (ES)", href: "/delivery-houston" },
    ],
  },
};
