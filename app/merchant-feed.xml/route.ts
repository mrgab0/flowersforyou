import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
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

interface FeedProduct {
  _id: { toString(): string };
  name: string;
  slug: string;
  sku?: string;
  description?: string;
  description_en?: string;
  price: number;
  images?: string[];
  stock?: number;
  category?: string;
}

export async function GET() {
  let itemsXml = "";

  try {
    await dbConnect();
    const products = (await Product.find({
      isDeleted: { $ne: true },
      isActive: { $ne: false },
    })
      .select("name slug sku description description_en price images stock category")
      .lean()) as unknown as FeedProduct[];

    itemsXml = products
      .filter((product) => Boolean(product.slug && product.name && Number.isFinite(Number(product.price))))
      .map((product) => {
        const id = product.sku?.trim() || product._id.toString();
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
        const rawFirst = product.images?.[0];
        const imageLink = !rawFirst
          ? toAbsoluteUrl(BUSINESS_INFO.logoPath)
          : rawFirst.startsWith("data:")
            ? `${SITE_URL}/api/product-image/${product._id.toString()}`
            : toAbsoluteUrl(rawFirst);
        const additionalImages = (product.images || [])
          .slice(1, 11)
          .map((img, idx) => ({ img, idx: idx + 1 }))
          .filter(({ img }) => Boolean(img))
          .map(({ img, idx }) => {
            const imgUrl = img.startsWith("data:")
              ? `${SITE_URL}/api/product-image/${product._id.toString()}?i=${idx}`
              : toAbsoluteUrl(img);
            return `      <g:additional_image_link>${escapeXml(imgUrl)}</g:additional_image_link>`;
          })
          .join("\n");
        const availability = (product.stock ?? 1) > 0 ? "in_stock" : "out_of_stock";
        const price = `${Number(product.price || 0).toFixed(2)} USD`;

        return [
          "    <item>",
          `      <g:id>${escapeXml(id)}</g:id>`,
          `      <g:title>${escapeXml(title)}</g:title>`,
          `      <g:description>${escapeXml(description)}</g:description>`,
          `      <g:link>${escapeXml(link)}</g:link>`,
          `      <g:image_link>${escapeXml(imageLink)}</g:image_link>`,
          ...(additionalImages ? [additionalImages] : []),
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
  } catch (error) {
    console.error("Merchant feed generation error:", error);
  }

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
