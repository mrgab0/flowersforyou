import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { DEFAULT_DELIVERY_OPTIONS } from "@/lib/deliveryOptions";
import { BUSINESS_INFO, HOME_FAQS, SITE_URL } from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const lines: string[] = [
    `# ${BUSINESS_INFO.name}`,
    "",
    `> ${BUSINESS_INFO.description}`,
    "",
    "## Información del negocio",
    `- Nombre: ${BUSINESS_INFO.name}`,
    `- Sitio web: ${SITE_URL}`,
    `- Dirección: ${BUSINESS_INFO.fullAddress}`,
    `- Teléfono / WhatsApp: ${BUSINESS_INFO.phone}`,
    `- Correo: ${BUSINESS_INFO.email}`,
    "- Área de servicio: Houston, Texas y alrededores",
    "- Métodos de pago: Zelle y Efectivo",
    "",
    "## Opciones de entrega en Houston, TX",
  ];

  for (const option of DEFAULT_DELIVERY_OPTIONS) {
    const priceLabel = option.extraPrice > 0 ? `$${option.extraPrice.toFixed(2)} USD` : "Gratis ($0.00)";
    lines.push(
      `- ${option.title.replace(/[^\p{L}\p{N}\s/$().,:-]/gu, "").trim()}: ${priceLabel} — ${option.estimatedTimeLabel}. ${option.description}`
    );
  }

  lines.push("", "## Páginas principales");
  lines.push(`- [Inicio / Catálogo](${SITE_URL}/)`);
  lines.push(`- [Versión Español](${SITE_URL}/es)`);
  lines.push(`- [English Version](${SITE_URL}/en)`);
  lines.push(`- [Sitemap XML](${SITE_URL}/sitemap.xml)`);

  try {
    await dbConnect();
    const products = await Product.find({
      isDeleted: { $ne: true },
      isActive: { $ne: false },
    })
      .select("name slug price category description")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    if (products.length > 0) {
      lines.push("", "## Catálogo de arreglos florales");
      for (const product of products as Array<{
        name: string;
        slug: string;
        price: number;
        category?: string;
        description?: string;
      }>) {
        const shortDesc = (product.description || "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 140);
        const category = product.category ? ` (${product.category})` : "";
        lines.push(
          `- [${product.name}](${SITE_URL}/productos/${product.slug}) — $${Number(
            product.price || 0
          ).toFixed(2)} USD${category}${shortDesc ? `: ${shortDesc}` : ""}`
        );
      }
    }
  } catch {
    // Si la DB no responde en runtime, devolvemos el índice base sin error 500
  }

  lines.push("", "## Preguntas frecuentes");
  for (const faq of HOME_FAQS) {
    lines.push(`### ${faq.question}`);
    lines.push(faq.answer, "");
  }

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
