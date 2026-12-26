import type { Metadata } from "next";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
import "@/lib/models/Addon"; // Importación con efecto secundario para asegurar registro
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/shop/ProductDetail";
import {
  BUSINESS_INFO,
  SITE_URL,
  constructMetadata,
  getBreadcrumbSchema,
  getProductSchema,
  safeJsonLd,
} from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await dbConnect();
  const { slug } = await params;

  const productDoc = (await Product.findOne({
    slug,
    isDeleted: { $ne: true },
    isActive: { $ne: false },
  })
    .select("name slug description description_en images price category seo")
    .lean()) as unknown as {
    name?: string;
    slug?: string;
    description?: string;
    description_en?: string;
    images?: string[];
    price?: number;
    category?: string;
    seo?: { title?: string; description?: string };
  } | null;

  if (!productDoc) {
    return constructMetadata({
      title: "Producto no encontrado",
      description: BUSINESS_INFO.description,
      path: `/productos/${slug}`,
    });
  }

  const title =
    productDoc.seo?.title ||
    `${productDoc.name} en Houston, TX`;
  const rawDescription =
    productDoc.seo?.description ||
    productDoc.description ||
    productDoc.description_en ||
    `${productDoc.name} por $${Number(productDoc.price || 0).toFixed(2)} USD con delivery el mismo día en Houston, TX.`;
  const description = rawDescription.replace(/\s+/g, " ").trim().slice(0, 160);

  return constructMetadata({
    title,
    description,
    image: productDoc.images?.[0],
    path: `/productos/${productDoc.slug || slug}`,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await dbConnect();

  const resolvedParams = await params;
  const productDoc = await Product.findOne({
    slug: resolvedParams.slug,
    isDeleted: { $ne: true },
    isActive: { $ne: false },
  })
    .populate("addons")
    .lean();

  if (!productDoc) {
    notFound();
  }

  // Convertimos a JSON plano para que React pueda pasarlo a un Client Component
  const product = JSON.parse(JSON.stringify(productDoc));
  const productSchema = getProductSchema(product);
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: "Inicio", url: `${SITE_URL}/` },
    { name: product.category || "Arreglos Florales", url: `${SITE_URL}/#catalogo` },
    { name: product.name, url: `${SITE_URL}/productos/${product.slug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(productSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(breadcrumbSchema) }}
      />
      <ProductDetail product={product} />
    </>
  );
}
