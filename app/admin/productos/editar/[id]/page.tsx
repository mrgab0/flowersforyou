import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import { Product } from "@/lib/models/Product";
import { Addon } from "@/lib/models/Addon";
import { EditProductForm, EditableProduct } from "@/components/admin/EditProductForm";

export const dynamic = "force-dynamic";

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  await dbConnect();

  const resolvedParams = await params;

  if (!mongoose.isValidObjectId(resolvedParams.id)) {
    return <div className="p-8">ID de producto inválido</div>;
  }

  const productDoc: any = await Product.findById(resolvedParams.id).populate("addons").lean();
  const allAddons = await Addon.find({ isActive: true, isDeleted: { $ne: true } }).lean();

  if (!productDoc) {
    return <div className="p-8">Producto no encontrado</div>;
  }

  const safeAddons = Array.isArray(productDoc.addons)
    ? productDoc.addons.filter((addon: any) => addon !== null && addon !== undefined)
    : [];

  const safeStemTiers = Array.isArray(productDoc.stemTiers)
    ? productDoc.stemTiers.map((tier: any) => ({
        label: String(tier?.label || ""),
        stems: Number(tier?.stems) || 0,
        price: Number(tier?.price) || 0,
      }))
    : [];

  const serializedProduct: EditableProduct = {
    _id: productDoc._id.toString(),
    name: String(productDoc.name || ""),
    slug: String(productDoc.slug || ""),
    sku: String(productDoc.sku || ""),
    description: String(productDoc.description || ""),
    price: Number(productDoc.price) || 0,
    images: Array.isArray(productDoc.images) ? productDoc.images.filter(Boolean) : [],
    stock: Number(productDoc.stock) || 0,
    category: String(productDoc.category || "General"),
    badge: String(productDoc.badge || ""),
    addons: JSON.parse(JSON.stringify(safeAddons)),
    availableColors: Array.isArray(productDoc.availableColors)
      ? productDoc.availableColors.filter(Boolean)
      : [],
    stemTiers: safeStemTiers,
    pricePerExtraRose:
      productDoc.pricePerExtraRose !== undefined ? Number(productDoc.pricePerExtraRose) : undefined,
  };

  return (
    <EditProductForm
      product={serializedProduct}
      allAddons={JSON.parse(JSON.stringify(allAddons))}
    />
  );
}
