import { fetchLightweightProducts } from "@/lib/seo-products";
import { BUSINESS_INFO, SITE_URL, toAbsoluteUrl } from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const products = await fetchLightweightProducts(toAbsoluteUrl(BUSINESS_INFO.logoPath));

  const itemsXml = products
    .filter((product) => Boolean(product.slug && product.name && Number.isFinite(product.price)))
    .map((product) => {
      const id = product.sku?.trim() || product._id;
      const title = product.name.trim().slice(0, 150);
      const description = (
        product.description_en ||
        product.description ||
        `${product.name} available for same-day delivery in Houston, TX.`
      )
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 5000);
      const link = `${SITE_URL}/productos/${product.slug}`;
      const imageLink = toAbsoluteUrl(product.image);
      const availability = (product.stock ?? 1) > 0 ? "in_stock" : "out_of_stock";
      const price = `${product.price.toFixed(2)} USD`;

      return [
        "    <item>",
        `      <g:id>${escapeXml(id)}</g:id>`,
        `      <g:title>${escapeXml(title)}</g:title>`,
        `      <g:description>${escapeXml(description)}</g:description>`,
        `      <g:link>${escapeXml(link)}</g:link>`,
        `      <g:image_link>${escapeXml(imageLink)}</g:image_link>`,
        `      <g:availability>${availability}</g:availability>`,
        `      <g:price>${escapeXml(price)}</g:price>`,
        `      <g:brand>${escapeXml(BUSINESS_INFO.name)}</g:brand>`,
        "      <g:condition>new</g:condition>",
        "      <g:google_product_category>Arts &amp; Entertainment &gt; Party &amp; Celebration &gt; Gift Giving &gt; Fresh Cut Flowers</g:google_product_category>",
        `      <g:product_type>${escapeXml(product.category || "Floral Arrangements")}</g:product_type>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escapeXml(BUSINESS_INFO.name)}</title>
    <link>${escapeXml(SITE_URL)}</link>
    <description>${escapeXml(BUSINESS_INFO.description)}</description>
${itemsXml}
  </channel>
</rss>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
