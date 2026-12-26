import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";

export const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&q=80&w=800";

export interface LightweightProduct {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  price: number;
  stock?: number;
  category?: string;
  description?: string;
  description_en?: string;
  image: string;
  imageCount: number;
}

/**
 * Consulta productos activos sin transferir strings Base64 gigantes desde MongoDB.
 * Si la primera imagen es Base64 (data:...), devuelve la URL ligera /api/product-image/[id].
 */
export async function fetchLightweightProducts(
  fallbackImage: string = FALLBACK_PRODUCT_IMAGE
): Promise<LightweightProduct[]> {
  try {
    await dbConnect();
    const rows = (await Product.aggregate([
      {
        $match: {
          isDeleted: { $ne: true },
          isActive: { $ne: false },
        },
      },
      {
        $project: {
          name: 1,
          slug: 1,
          sku: 1,
          price: 1,
          stock: 1,
          category: 1,
          description: 1,
          description_en: 1,
          imageCount: { $size: { $ifNull: ["$images", []] } },
          firstImagePrefix: {
            $substrCP: [{ $ifNull: [{ $arrayElemAt: ["$images", 0] }, ""] }, 0, 5],
          },
          externalImage: {
            $cond: [
              {
                $eq: [
                  { $substrCP: [{ $ifNull: [{ $arrayElemAt: ["$images", 0] }, ""] }, 0, 5] },
                  "data:",
                ],
              },
              null,
              { $arrayElemAt: ["$images", 0] },
            ],
          },
        },
      },
    ])) as Array<{
      _id: { toString(): string };
      name: string;
      slug: string;
      sku?: string;
      price: number;
      stock?: number;
      category?: string;
      description?: string;
      description_en?: string;
      imageCount?: number;
      firstImagePrefix?: string;
      externalImage?: string | null;
    }>;

    return rows.map((row) => {
      const id = row._id.toString();
      const imageCount = Number(row.imageCount || 0);
      const image =
        row.firstImagePrefix === "data:"
          ? `/api/product-image/${id}`
          : row.externalImage || fallbackImage;

      return {
        _id: id,
        name: row.name,
        slug: row.slug,
        sku: row.sku,
        price: Number(row.price || 0),
        stock: row.stock,
        category: row.category,
        description: row.description,
        description_en: row.description_en,
        image,
        imageCount,
      };
    });
  } catch (error) {
    console.error("fetchLightweightProducts error:", error);
    return [];
  }
}
