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
      `- ${option.title.replace(/[^\x20-\x7E\u00C0-\u024F]/g, "").trim()}: ${priceLabel} — ${option.estimatedTimeLabel}. ${option.description}`
    );
  }

  lines.push("", "## Páginas principales");
  lines.push(`- [Inicio / Catálogo (ES)](${SITE_URL}/)`);
  lines.push(`- [Versión Español](${SITE_URL}/es)`);
  lines.push(`- [Houston Florist (EN)](${SITE_URL}/en)`);
  lines.push(`- [Flores a Domicilio Houston (ES)](${SITE_URL}/delivery-houston)`);
  lines.push(`- [Same-Day Flower Delivery Houston (EN)](${SITE_URL}/en/same-day-flower-delivery-houston)`);
  lines.push(`- [Roses Delivery Houston (EN)](${SITE_URL}/en/roses-delivery-houston)`);
  lines.push(`- [Funeral & Sympathy Flowers Houston (EN)](${SITE_URL}/en/funeral-sympathy-flowers-houston)`);
  lines.push(`- [Houston Medical Center Florist (EN)](${SITE_URL}/en/medical-center-florist-houston)`);
  lines.push(`- [Spring Branch Florist Houston (EN)](${SITE_URL}/en/spring-branch-florist-houston)`);
  lines.push(`- [Downtown Houston Flower Shop (EN)](${SITE_URL}/en/downtown-houston-flower-shop)`);
  lines.push(`- [Houston Heights Florist (EN)](${SITE_URL}/en/houston-heights-florist)`);
  lines.push(`- [Sitemap XML](${SITE_URL}/sitemap.xml)`);
  lines.push(`- [Google Merchant Center Feed](${SITE_URL}/merchant-feed.xml)`);
  lines.push(`- [Política de Devoluciones](${SITE_URL}/politica-devoluciones)`);
  lines.push(`- [Contacto](${SITE_URL}/contacto)`);
  lines.push(`- [Nosotros](${SITE_URL}/nosotros)`);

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
      for (const product of products as unknown as Array<{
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
