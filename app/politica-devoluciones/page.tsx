import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS_INFO, SITE_URL, constructMetadata } from "@/lib/seo-utils";

export const metadata: Metadata = constructMetadata({
  title: "Política de Devoluciones y Reemplazos | Refund Policy",
  description:
    "Política de devoluciones, reemplazos y cambios de Flowers For You LLC en Houston, TX para arreglos florales y flores frescas.",
  path: "/politica-devoluciones",
});

export default function ReturnPolicyPage() {
  return (
    <main className="min-h-screen bg-[#F9F9F9] py-14">
      <div className="container mx-auto px-6 max-w-3xl">
        <div className="bg-white rounded-3xl p-8 md:p-12 border border-gray-100 shadow-sm space-y-8">
          <div>
            <Link
              href="/"
              className="text-sm font-semibold text-[#FF97A4] hover:text-[#B0004A]"
            >
              ← Volver al inicio
            </Link>
            <h1 className="text-3xl md:text-4xl font-serif font-black text-[#1A1C1C] mt-4">
              Política de Devoluciones y Reemplazos
            </h1>
            <p className="text-sm text-gray-500 mt-2">
              {BUSINESS_INFO.name} · {BUSINESS_INFO.fullAddress} · Actualizada: Diciembre 2026
            </p>
          </div>

          <section className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-bold text-[#1A1C1C]">
              1. Productos perecederos (flores frescas)
            </h2>
            <p>
              Debido a que nuestros arreglos florales y ramos son productos perecederos hechos a medida,{" "}
              <strong>no aceptamos devoluciones por cambio de opinión</strong> una vez entregado o retirado el pedido.
            </p>
          </section>

          <section className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-bold text-[#1A1C1C]">
              2. Flores dañadas o pedidos incorrectos (reemplazo / garantía)
            </h2>
            <p>
              Si tu arreglo llega dañado, marchito o no corresponde al pedido realizado, contáctanos dentro de las primeras{" "}
              <strong>24 horas</strong> posteriores a la entrega con fotos claras del producto y tu número de orden.
              Evaluaremos el caso para ofrecer un <strong>reemplazo sin costo adicional</strong> o una solución justa.
            </p>
          </section>

          <section className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-bold text-[#1A1C1C]">
              3. Cambios y cancelaciones antes de la entrega
            </h2>
            <p>
              Puedes solicitar cambios en la dirección, fecha o mensaje del pedido antes de que el arreglo sea preparado o despachado.
              Una vez en ruta, no es posible cancelar el servicio de entrega.
            </p>
          </section>

          <section className="space-y-3 text-gray-700 leading-relaxed">
            <h2 className="text-xl font-bold text-[#1A1C1C]">
              4. Cómo contactarnos
            </h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>
                WhatsApp / Teléfono: <strong>+1 (657) 698-8586</strong>
              </li>
              <li>
                Correo: <strong>{BUSINESS_INFO.email}</strong>
              </li>
              <li>
                Dirección: <strong>{BUSINESS_INFO.fullAddress}</strong>
              </li>
              <li>
                Sitio web: <strong>{SITE_URL}</strong>
              </li>
            </ul>
          </section>

          <hr className="border-gray-100" />

          <section className="space-y-3 text-gray-600 leading-relaxed text-sm">
            <h2 className="text-lg font-bold text-[#1A1C1C]">
              Return &amp; Replacement Policy (English)
            </h2>
            <p>
              Because fresh flowers and custom floral arrangements are perishable items,{" "}
              <strong>we do not accept returns for non-defective items or change of mind</strong> once delivered or picked up.
            </p>
            <p>
              If your arrangement arrives damaged, wilted, or incorrect, please contact us within{" "}
              <strong>24 hours</strong> of delivery with photos and your order number via WhatsApp at{" "}
              <strong>+1 (657) 698-8586</strong> or email at <strong>{BUSINESS_INFO.email}</strong>.
              Eligible defective orders will receive a replacement or appropriate resolution.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
