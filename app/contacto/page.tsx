import type { Metadata } from "next";
import Link from "next/link";
import { MapPin, Phone, Mail, MessageCircle, Clock, Truck } from "lucide-react";
import {
  BUSINESS_INFO,
  SITE_URL,
  constructMetadata,
  getBreadcrumbSchema,
  getLocalBusinessSchema,
  safeJsonLd,
} from "@/lib/seo-utils";

export const metadata: Metadata = constructMetadata({
  title: "Contacto | Flowers For You LLC en Houston, TX",
  description:
    "Contáctanos en 6705 Fairway Dr., Houston, TX 77087 o por WhatsApp al +1 (657) 698-8586. Pedidos de flores y entregas el mismo día en Houston.",
  path: "/contacto",
});

export default function ContactoPage() {
  const floristSchema = getLocalBusinessSchema(null);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Inicio", url: `${SITE_URL}/` },
    { name: "Contacto", url: `${SITE_URL}/contacto` },
  ]);

  const mapUrl =
    "https://www.google.com/maps/search/?api=1&query=6705+Fairway+Dr+Houston+TX+77087";
  const whatsappEs =
    "https://wa.me/16576988586?text=Hola%2C%20me%20gustar%C3%ADa%20ordenar%20un%20arreglo%20floral%20en%20Houston";
  const whatsappEn =
    "https://wa.me/16576988586?text=Hi%2C%20I%20would%20like%20to%20order%20a%20floral%20arrangement%20in%20Houston";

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
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-sm">
          <Link
            href="/"
            className="text-sm font-semibold text-[#FF97A4] hover:text-[#B0004A]"
          >
            ← Volver al inicio
          </Link>
          <span className="block text-[#FF97A4] text-xs font-black uppercase tracking-[0.2em] mt-6">
            {BUSINESS_INFO.name}
          </span>
          <h1 className="text-3xl md:text-5xl font-serif font-black text-[#1A1C1C] mt-2 mb-4">
            Contacto / Contact Us
          </h1>
          <p className="text-gray-600 text-lg leading-relaxed max-w-2xl">
            Atención bilingüe en español e inglés para pedidos de flores, ramos de rosas y entregas el mismo día en Houston, TX.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#D81B60] font-bold">
                <MapPin size={18} />
                <span>Dirección / Address</span>
              </div>
              <p className="text-[#1A1C1C] font-semibold">
                {BUSINESS_INFO.fullAddress}
              </p>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block text-sm font-bold text-[#D81B60] underline underline-offset-4 hover:text-[#1A1C1C]"
              >
                Abrir en Google Maps →
              </a>
            </div>

            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#D81B60] font-bold">
                <Phone size={18} />
                <span>Teléfono / WhatsApp</span>
              </div>
              <p className="text-[#1A1C1C] font-semibold">+1 (657) 698-8586</p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={whatsappEs}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#25D366] text-white px-4 py-2 rounded-full hover:opacity-90 transition"
                >
                  <MessageCircle size={14} />
                  WhatsApp (ES)
                </a>
                <a
                  href={whatsappEn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold bg-[#1A1C1C] text-white px-4 py-2 rounded-full hover:opacity-90 transition"
                >
                  <MessageCircle size={14} />
                  WhatsApp (EN)
                </a>
              </div>
            </div>

            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#D81B60] font-bold">
                <Mail size={18} />
                <span>Correo / Email</span>
              </div>
              <p className="text-[#1A1C1C] font-semibold">sales@flowerforyoullc.com</p>
              <p className="text-sm text-gray-500">ceo@flowerforyoullc.com</p>
            </div>

            <div className="bg-[#F9F9F9] rounded-2xl p-6 space-y-2">
              <div className="flex items-center gap-2 text-[#D81B60] font-bold">
                <Truck size={18} />
                <span>Entregas y Pagos</span>
              </div>
              <p className="text-sm text-gray-700">
                Estándar 3h ($25) · Prioritaria 1h ($35) · Express VIP 30–45 min ($40) · Retiro en tienda gratis.
              </p>
              <p className="text-xs text-gray-500 flex items-center gap-1.5 pt-1">
                <Clock size={13} />
                Pagos: Zelle y Efectivo
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
            <Link
              href="/delivery-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Flores a Domicilio Houston
            </Link>
            <Link
              href="/en/same-day-flower-delivery-houston"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Same-Day Flower Delivery (EN)
            </Link>
            <Link
              href="/politica-devoluciones"
              className="text-sm font-semibold text-[#1A1C1C] bg-[#F9F9F9] hover:bg-[#FF97A4] hover:text-white px-4 py-2 rounded-full transition-colors"
            >
              Política de Devoluciones
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
