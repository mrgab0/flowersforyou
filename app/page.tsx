import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard/ProductCard";
import { WhatsAppButton } from "@/components/shop/WhatsAppButton/WhatsAppButton";
import { LoginButton } from "@/components/LoginButton";
import { HeroSlider } from "@/components/shop/HeroSlider/HeroSlider";
import { StickyNav } from "@/components/shop/StickyNav";
import { HeroWithPromo } from "@/components/shop/HeroWithPromo";
import { CreditCard } from "lucide-react";
import dbConnect from "@/lib/db";
import { SiteConfig } from "@/lib/models/SiteConfig";
import { fetchLightweightProducts } from "@/lib/seo-products";
import {
  BUSINESS_INFO,
  HOME_FAQS,
  getFaqSchema,
  getLocalBusinessSchema,
  safeJsonLd,
} from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export default async function Home() {
  const products = await fetchLightweightProducts();
  let siteConfig: Record<string, unknown> | null = null;
  try {
    await dbConnect();
    siteConfig = (await SiteConfig.findOne({ key: "global" }).lean()) as Record<string, unknown> | null;
  } catch {
    siteConfig = null;
  }

  const floristSchema = getLocalBusinessSchema(siteConfig as any);
  const faqSchema = getFaqSchema(HOME_FAQS);

  return (
    <main className="min-h-screen bg-[#F9F9F9]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(floristSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqSchema) }}
      />
      {/* Hero Section */}
      <section className="relative h-[60vh] flex flex-col items-center justify-center bg-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 -left-20 w-72 h-72 bg-[#FF97A4] rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 -right-20 w-96 h-96 bg-[#FF97A4] rounded-full blur-3xl animate-pulse delay-700" />
        </div>
        
        {/* Aquí insertamos la navegación */}
        <StickyNav />

        <div className="container mx-auto px-6 text-center z-10">
          <h1 className="text-5xl md:text-7xl font-serif font-black text-[#1A1C1C] mb-6 tracking-tighter">
            Flowers <span className="text-[#FF97A4]">For You</span> LLC
          </h1>
          <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            Florería boutique en Houston, TX. Ramos de rosas y arreglos florales de lujo con delivery el mismo día a domicilio y retiro gratis.
          </p>
          <a
            href="#catalogo"
            className="inline-block bg-[#FF97A4] text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-[#B0004A] transition-all shadow-xl shadow-[#FF97A4]/20"
          >
            Explorar Colección
          </a>
          <div>
            <HeroWithPromo locale="es" />
          </div>
        </div>
      </section>

      {/* Slider Section */}
      <div className="container mx-auto px-6 -mt-24 relative z-20">
        <HeroSlider />
      </div>

      {/* Product Grid */}
      <section id="catalogo" className="container mx-auto px-6 py-20">
        <div className="flex justify-between items-end mb-12">
          <div>
            <span className="text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em]">Selección Premium</span>
            <h2 className="text-4xl font-serif font-bold text-[#1A1C1C] mt-2">Nuestras Flores</h2>
          </div>
          <a href="#catalogo" className="text-[#FF97A4] font-bold border-b-2 border-[#FF97A4] pb-1 hover:text-[#B0004A] hover:border-[#B0004A] transition-all">
            Ver catálogo completo
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {products.length > 0 ? (
            products.map((product) => (
              <ProductCard
                key={product._id}
                id={product._id}
                name={product.name}
                slug={product.slug}
                price={product.price}
                category={product.category || "Arreglo Floral"}
                image={product.image}
              />
            ))
          ) : (
            <p className="text-gray-500">No hay productos disponibles por el momento.</p>
          )}
        </div>
      </section>

      {/* Enlaces internos SEO (profundidad de rastreo = 1) */}
      <section className="container mx-auto px-6 pb-12">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
          <h2 className="text-2xl font-serif font-bold text-[#1A1C1C] mb-4">
            Servicios de entrega de flores en Houston
          </h2>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/delivery-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Flores a Domicilio Houston
            </Link>
            <Link
              href="/en"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              English Store (Houston Florist)
            </Link>
            <Link
              href="/en/same-day-flower-delivery-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Same-Day Flower Delivery Houston
            </Link>
            <Link
              href="/en/roses-delivery-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Roses Delivery Houston
            </Link>
            <Link
              href="/en/funeral-sympathy-flowers-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Funeral &amp; Sympathy Flowers
            </Link>
            <Link
              href="/en/medical-center-florist-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Medical Center Florist
            </Link>
            <Link
              href="/en/spring-branch-florist-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Spring Branch Florist
            </Link>
            <Link
              href="/en/downtown-houston-flower-shop"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Downtown Houston Flower Shop
            </Link>
            <Link
              href="/en/houston-heights-florist"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Houston Heights Florist
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section (SEO & GEO) */}
      <section id="preguntas-frecuentes" className="container mx-auto px-6 pb-20">
        <div className="max-w-4xl mx-auto bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100">
          <span className="text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em]">
            Entregas en Houston, TX
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-[#1A1C1C] mt-2 mb-8">
            Preguntas frecuentes
          </h2>
          <div className="space-y-6">
            {HOME_FAQS.map((faq) => (
              <div key={faq.question} className="border-b border-gray-100 pb-6 last:border-0 last:pb-0">
                <h3 className="text-lg font-bold text-[#1A1C1C] mb-2">
                  {faq.question}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 mt-8">
            Dirección: {BUSINESS_INFO.fullAddress} · WhatsApp: +1 (657) 698-8586
          </p>
        </div>
      </section>

      {/* Global Components */}
      <WhatsAppButton phoneNumber="16576988586" />

      {/* Footer */}
      <footer className="bg-[#1A1C1C] text-gray-200 py-16">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 border-b border-gray-800 pb-12 mb-12">
            <h3 className="text-2xl font-serif font-bold text-white">Flowers For You</h3>
            <div className="flex gap-6 text-sm font-bold tracking-widest text-gray-300 uppercase">
              <span>6705 Fairway Dr.</span>
              <span>Houston Texas 77087</span>
              <span>Boutique Digital</span>
            </div>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 text-center md:text-left">
            <p className="text-gray-400 font-bold text-sm uppercase tracking-widest">
              © 2026 Flowers For You. Creado por{" "}
              <a
                href="https://alonsorios.dev"
                target="_blank"
                rel="noopener noreferrer"
                className="normal-case text-white underline underline-offset-4 hover:text-[#FF97A4] transition-colors"
              >
                alonsorios.dev
              </a>
              {" · "}
              <Link
                href="/politica-devoluciones"
                className="normal-case text-gray-300 underline underline-offset-4 hover:text-[#FF97A4] transition-colors"
              >
                Política de Devoluciones
              </Link>
            </p>
            <div className="flex justify-center md:justify-end gap-4 items-center">
              <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Aceptamos:</span>
              <div className="flex gap-3 text-white">
                <CreditCard size={24} strokeWidth={1.5} />
                <span className="text-xs font-semibold">Zelle • Efectivo</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}

