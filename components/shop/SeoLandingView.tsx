import Link from "next/link";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { SiteConfig } from "@/lib/models/SiteConfig";
import { ProductCard } from "@/components/shop/ProductCard/ProductCard";
import { WhatsAppButton } from "@/components/shop/WhatsAppButton/WhatsAppButton";
import type { SeoLandingConfig } from "@/lib/seo-landings";
import {
  BUSINESS_INFO,
  SITE_URL,
  getBreadcrumbSchema,
  getFaqSchema,
  getLocalBusinessSchema,
  getServiceSchema,
  safeJsonLd,
} from "@/lib/seo-utils";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&q=80&w=800";

interface LeanProduct {
  _id: { toString(): string };
  name: string;
  slug: string;
  price: number;
  category?: string;
  description?: string;
  images?: string[];
}

export async function SeoLandingView({ config }: { config: SeoLandingConfig }) {
  await dbConnect();

  let allProducts: LeanProduct[] = [];
  let siteConfig: Record<string, unknown> | null = null;
  try {
    allProducts = (await Product.find({
      isDeleted: { $ne: true },
      isActive: { $ne: false },
    })
      .select("name slug price category description images")
      .lean()) as unknown as LeanProduct[];
  } catch {
    allProducts = [];
  }
  try {
    siteConfig = (await SiteConfig.findOne({ key: "global" }).lean()) as Record<string, unknown> | null;
  } catch {
    siteConfig = null;
  }
  let displayProducts = allProducts;

  if (config.categoryKeywords.length > 0 && allProducts.length > 0) {
    const matched = allProducts.filter((product) => {
      const haystack = `${product.name} ${product.category || ""} ${product.description || ""}`.toLowerCase();
      return config.categoryKeywords.some((kw) => haystack.includes(kw));
    });
    if (matched.length >= 3) {
      displayProducts = matched;
    }
  }

  const pageUrl = `${SITE_URL}${config.path}`;
  const homeUrl = config.locale === "en" ? `${SITE_URL}/en` : `${SITE_URL}/`;
  const homeLabel = config.locale === "en" ? "Home" : "Inicio";

  const floristSchema = getLocalBusinessSchema(siteConfig as any);
  const serviceSchema = getServiceSchema({
    name: config.h1,
    description: config.metaDescription,
    url: pageUrl,
    serviceType: config.serviceType,
  });
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: homeLabel, url: homeUrl },
    { name: config.h1, url: pageUrl },
  ]);
  const faqSchema = getFaqSchema(config.faqs);

  return (
    <main className="min-h-screen bg-[#F9F9F9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(floristSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
      />

      {/* Hero */}
      <section className="bg-white border-b border-gray-100 py-14 md:py-20">
        <div className="container mx-auto px-6 max-w-5xl">
          <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6 flex items-center gap-2">
            <Link href={config.locale === "en" ? "/en" : "/"} className="hover:text-[#FF97A4]">
              {homeLabel}
            </Link>
            <span>/</span>
            <span className="text-[#1A1C1C] font-medium">{config.h1}</span>
          </nav>

          <span className="text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em]">
            {config.eyebrow}
          </span>
          <h1 className="text-4xl md:text-6xl font-serif font-black text-[#1A1C1C] mt-3 mb-6 tracking-tight leading-tight">
            {config.h1}
          </h1>
          <p className="text-lg md:text-xl text-gray-600 max-w-3xl leading-relaxed mb-8">
            {config.intro}
          </p>

          <div className="flex flex-wrap gap-4">
            <a
              href="#catalogo"
              className="inline-block bg-[#FF97A4] text-white px-8 py-3.5 rounded-full font-bold hover:bg-[#B0004A] transition-colors shadow-lg shadow-[#FF97A4]/20"
            >
              {config.ctaLabel}
            </a>
            <a
              href={config.secondaryCtaHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block border-2 border-[#1A1C1C] text-[#1A1C1C] px-8 py-3.5 rounded-full font-bold hover:bg-[#1A1C1C] hover:text-white transition-colors"
            >
              {config.secondaryCtaLabel}
            </a>
          </div>
        </div>
      </section>

      {/* Delivery pricing & turnaround block (high citability for SEO + GEO) */}
      <section className="container mx-auto px-6 py-14 max-w-5xl">
        <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1C1C] mb-6">
          {config.highlightsTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {config.highlights.map((item) => (
            <div
              key={item.label}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm flex items-start justify-between gap-4"
            >
              <div>
                <h3 className="font-bold text-[#1A1C1C]">{item.label}</h3>
                <p className="text-sm text-gray-500 mt-1">{item.note}</p>
              </div>
              <span className="text-[#FF97A4] font-black text-lg whitespace-nowrap">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog */}
      <section id="catalogo" className="container mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em]">
              {BUSINESS_INFO.name}
            </span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#1A1C1C] mt-2">
              {config.catalogTitle}
            </h2>
          </div>
          <Link
            href={config.locale === "en" ? "/en#catalogo" : "/#catalogo"}
            className="text-[#FF97A4] font-bold border-b-2 border-[#FF97A4] pb-1 w-fit hover:text-[#B0004A] hover:border-[#B0004A] transition-colors"
          >
            {config.locale === "en" ? "View full catalog" : "Ver catálogo completo"}
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {displayProducts.length > 0 ? (
            displayProducts.slice(0, 12).map((product) => {
              const firstImg = product.images?.[0];
              const imageSrc = !firstImg
                ? FALLBACK_IMAGE
                : firstImg.startsWith("data:")
                  ? `/api/product-image/${product._id.toString()}`
                  : firstImg;
              return (
                <ProductCard
                  key={product._id.toString()}
                  id={product._id.toString()}
                  name={product.name}
                  slug={product.slug}
                  price={product.price}
                  category={product.category || "Floral Arrangement"}
                  image={imageSrc}
                />
              );
            })
          ) : (
            <p className="text-gray-500">
              {config.locale === "en"
                ? "No arrangements available right now. Message us on WhatsApp to order."
                : "No hay arreglos disponibles en este momento. Escríbenos por WhatsApp para ordenar."}
            </p>
          )}
        </div>
      </section>

      {/* Areas & ZIP codes */}
      <section className="container mx-auto px-6 py-12 max-w-5xl">
        <div className="bg-white rounded-3xl p-8 md:p-10 border border-gray-100 shadow-sm">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1C1C] mb-6">
            {config.areasTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 mb-6">
            {config.areas.map((area) => (
              <div
                key={area}
                className="bg-[#F9F9F9] rounded-xl px-4 py-3 text-sm font-semibold text-[#1A1C1C]"
              >
                {area}
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 leading-relaxed">
            <strong className="text-[#1A1C1C]">ZIP Codes:</strong>{" "}
            {config.zipCodes.join(" · ")}
          </p>
        </div>
      </section>

      {/* FAQs */}
      <section className="container mx-auto px-6 pb-16 max-w-5xl">
        <div className="bg-white rounded-3xl p-8 md:p-10 border border-gray-100 shadow-sm">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-[#1A1C1C] mb-6">
            {config.faqsTitle}
          </h2>
          <div className="space-y-6">
            {config.faqs.map((faq) => (
              <div key={faq.question} className="border-b border-gray-100 pb-5 last:border-0 last:pb-0">
                <h3 className="text-lg font-bold text-[#1A1C1C] mb-2">{faq.question}</h3>
                <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
            {config.relatedLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <WhatsAppButton phoneNumber={BUSINESS_INFO.whatsapp} />

      <footer className="bg-[#1A1C1C] text-gray-200 py-12">
        <div className="container mx-auto px-6 text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm font-bold uppercase tracking-widest text-gray-300">
            {BUSINESS_INFO.name} · {BUSINESS_INFO.fullAddress}
          </p>
          <p className="text-xs text-gray-400">
            Zelle &amp; Cash · WhatsApp: +1 (657) 698-8586
          </p>
        </div>
      </footer>
    </main>
  );
}
