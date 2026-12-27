import type { MetadataRoute } from "next";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { SITE_URL } from "@/lib/seo-utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/es`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/delivery-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/same-day-flower-delivery-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/roses-delivery-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/en/funeral-sympathy-flowers-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/en/medical-center-florist-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/en/spring-branch-florist-houston`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/en/downtown-houston-flower-shop`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/en/houston-heights-florist`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${SITE_URL}/politica-devoluciones`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${SITE_URL}/contacto`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/nosotros`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ];

  try {
    await dbConnect();
    const products = await Product.find({
      isDeleted: { $ne: true },
      isActive: { $ne: false },
    })
      .select("slug createdAt")
      .lean();

    const productEntries: MetadataRoute.Sitemap = (
      products as unknown as Array<{ slug?: string; createdAt?: Date }>
    )
      .filter((product): product is { slug: string; createdAt?: Date } =>
        Boolean(product.slug)
      )
      .map((product) => ({
        url: `${SITE_URL}/productos/${product.slug}`,
        lastModified: product.createdAt ? new Date(product.createdAt) : now,
        changeFrequency: "weekly",
        priority: 0.8,
      }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
