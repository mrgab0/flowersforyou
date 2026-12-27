import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Sparkles, Truck, MessageCircle } from "lucide-react";
import {
  BUSINESS_INFO,
  SITE_URL,
  constructMetadata,
  getBreadcrumbSchema,
  getLocalBusinessSchema,
  safeJsonLd,
} from "@/lib/seo-utils";

export const metadata: Metadata = constructMetadata({
  title: "Nosotros | Florería Boutique en Houston, TX",
  description:
    "Conoce a Flowers For You LLC, florería boutique en 6705 Fairway Dr., Houston, TX 77087 especializada en ramos de rosas, arreglos de lujo y entregas el mismo día.",
  path: "/nosotros",
});

export default function NosotrosPage() {
  const floristSchema = getLocalBusinessSchema(null);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Inicio", url: `${SITE_URL}/` },
    { name: "Nosotros", url: `${SITE_URL}/nosotros` },
  ]);

  return (
    <main className="min-h-screen bg-[#F9F9F9] py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(floristSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />

      <div className="container mx-auto px-6 max-w-4xl space-y-8">
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-sm space-y-8">
          <div>
            <Link
              href="/"
              className="text-sm font-semibold text-[#FF97A4] hover:text-[#B0004A]"
            >
              ← Volver al inicio
            </Link>
            <span className="block text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em] mt-6">
              Sobre Nosotros / About Us
            </span>
            <h1 className="text-3xl md:text-5xl font-serif font-black text-[#1A1C1C] mt-2 mb-4">
              {BUSINESS_INFO.name}
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed">
              Somos una florería boutique ubicada en Houston, Texas ({BUSINESS_INFO.fullAddress}). Diseñamos ramos de rosas, arreglos florales de lujo, cajas de corazón, ramos de dinero y detalles personalizados hechos a mano para cada ocasión.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <Sparkles className="text-[#D81B60]" size={22} />
              <h2 className="font-bold text-[#1A1C1C]">Diseño Boutique</h2>
              <p className="text-sm text-gray-600">
                Cada ramo se prepara fresco bajo pedido con rosas seleccionadas y presentación moderna.
              </p>
            </div>
            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <Truck className="text-[#D81B60]" size={22} />
              <h2 className="font-bold text-[#1A1C1C]">Entrega el Mismo Día</h2>
              <p className="text-sm text-gray-600">
                Estándar en 3h ($25), Prioritaria en 1h ($35), Express VIP en 30–45 min ($40) y retiro gratis.
              </p>
            </div>
            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <MapPin className="text-[#D81B60]" size={22} />
              <h2 className="font-bold text-[#1A1C1C]">Sede en Houston</h2>
              <p className="text-sm text-gray-600">
                {BUSINESS_INFO.fullAddress}. Cobertura en Downtown, Medical Center, Heights y Spring Branch.
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6 space-y-3">
            <h2 className="text-lg font-bold text-[#1A1C1C]">About Flowers For You LLC (English)</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Flowers For You LLC is a local Houston, TX floral boutique at {BUSINESS_INFO.fullAddress}, specializing in handcrafted luxury rose bouquets, custom gift boxes, and same-day flower delivery across Houston. Bilingual support is available in English and Spanish via WhatsApp at +1 (657) 698-8586.
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/#catalogo"
              className="inline-block bg-[#FF97A4] text-white px-7 py-3 rounded-full font-bold hover:bg-[#B0004A] transition"
            >
              Ver catálogo
            </Link>
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2 border-2 border-[#1A1C1C] text-[#1A1C1C] px-7 py-3 rounded-full font-bold hover:bg-[#1A1C1C] hover:text-white transition"
            >
              <MessageCircle size={16} />
              Contacto
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
