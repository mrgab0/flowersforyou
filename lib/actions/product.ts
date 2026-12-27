"use server";

import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import { Product, slugify } from "@/lib/models/Product";
import { Order } from "@/lib/models/Order";
import { Addon } from "@/lib/models/Addon";
import { revalidatePath } from "next/cache";
import { notifyIndexNow } from "@/lib/indexnow";

function revalidateSeoRoutes(slugs: Array<string | undefined> = []) {
  const routes = [
    "/",
    "/es",
    "/en",
    "/delivery-houston",
    "/en/same-day-flower-delivery-houston",
    "/en/roses-delivery-houston",
    "/en/funeral-sympathy-flowers-houston",
    "/en/medical-center-florist-houston",
    "/en/spring-branch-florist-houston",
    "/en/downtown-houston-flower-shop",
    "/en/houston-heights-florist",
    "/sitemap.xml",
    "/llms.txt",
    ...slugs
      .filter((slug): slug is string => Boolean(slug))
      .map((slug) => `/productos/${slug}`),
  ];

  for (const route of routes) {
    revalidatePath(route);
  }

  void notifyIndexNow(routes);
}

// --- PRODUCT ACTIONS ---

export async function fetchAddonsList() {
  await dbConnect();
  try {
    const addons = await Addon.find({ isDeleted: { $ne: true }, isActive: true }).lean();
    return JSON.parse(JSON.stringify(addons));
  } catch (e) {
    return [];
  }
}

export async function createProduct(formData: FormData) {
  try {
    await dbConnect();

    const name = String(formData.get("name") || "").trim();
    if (!name) {
      return { success: false, error: "El nombre del producto es obligatorio." };
    }

    const rawPrice = String(formData.get("price") ?? "").trim();
    const price = Number(rawPrice);
    if (!rawPrice || !Number.isFinite(price) || price < 0) {
      return { success: false, error: "El precio debe ser un número válido mayor o igual a 0." };
    }

    const category = String(formData.get("category") || "").trim();
    if (!category) {
      return { success: false, error: "La categoría es obligatoria." };
    }

    const description = String(formData.get("description") || "").trim();
    if (!description) {
      return { success: false, error: "La descripción del producto es obligatoria." };
    }

    const rawStock = String(formData.get("stock") ?? "0").trim();
    const parsedStock = Number(rawStock);
    if (rawStock !== "" && (!Number.isFinite(parsedStock) || parsedStock < 0)) {
      return { success: false, error: "El stock debe ser un número válido mayor o igual a 0." };
    }
    const stock = rawStock === "" ? 0 : Math.trunc(parsedStock);

    const sku = String(formData.get("sku") || "").trim();
    const images = formData
      .getAll("images")
      .map((img) => String(img || "").trim())
      .filter((img) => img !== "");

    // Variantes y Floristería
    const flowerCountRaw = parseInt(String(formData.get("flowerCount") || "0"), 10);
    const flowerCount = Number.isFinite(flowerCountRaw) && flowerCountRaw >= 0 ? flowerCountRaw : 0;
    const bouquetType = String(formData.get("bouquetType") || "").trim();
    const badge = String(formData.get("badge") || "").trim();
    const addons = formData
      .getAll("addons")
      .map((val) => String(val || "").trim())
      .filter((val) => mongoose.isValidObjectId(val));
    const variants = formData
      .getAll("variants")
      .map((val) => String(val || "").trim())
      .filter((val) => mongoose.isValidObjectId(val));
    const availableColors = formData
      .getAll("availableColors")
      .map((val) => String(val || "").trim())
      .filter(Boolean);

    // Stem tiers JSON
    let stemTiers: Array<{ label: string; stems: number; price: number }> = [];
    const stemTiersJson = String(formData.get("stemTiersJson") || "").trim();
    if (stemTiersJson) {
      try {
        const parsed = JSON.parse(stemTiersJson);
        if (Array.isArray(parsed)) {
          stemTiers = parsed;
        }
      } catch {
        return { success: false, error: "Formato inválido en opciones de cantidad de rosas (stem tiers)." };
      }
    }

    const featureLabels = formData.getAll("featureLabels").map((v) => String(v || "").trim());
    const featureValues = formData.getAll("featureValues").map((v) => String(v || "").trim());
    const features = featureLabels
      .map((label, index) => ({ label, value: featureValues[index] || "" }))
      .filter((f) => f.label && f.value);

    // Resolver slug único antes de guardar (pre('save') respetará el slug asignado)
    const baseSlug = slugify(name) || `producto-${Date.now().toString(36).slice(-6)}`;
    let uniqueSlug = baseSlug;
    const slugConflict = await Product.exists({ slug: uniqueSlug });
    if (slugConflict) {
      uniqueSlug = `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`;
      const secondConflict = await Product.exists({ slug: uniqueSlug });
      if (secondConflict) {
        uniqueSlug = `${baseSlug}-${Date.now().toString(36).slice(-5)}`;
      }
    }

    const newProduct = new Product({
      name,
      price,
      category,
      description,
      images,
      stock,
      sku,
      flowerCount,
      bouquetType,
      badge,
      addons,
      variants,
      availableColors,
      stemTiers,
      features,
      isActive: true,
      isDeleted: false,
      slug: uniqueSlug,
    });

    const saved = await newProduct.save();
    revalidatePath("/admin/productos");
    revalidateSeoRoutes([saved.slug]);
    return { success: true, id: saved._id.toString(), slug: saved.slug };
  } catch (error: unknown) {
    console.error("Error al crear:", error);
    const mongoErr = error as { code?: number; keyPattern?: Record<string, unknown>; name?: string; message?: string };
    if (mongoErr?.code === 11000) {
      const field = mongoErr.keyPattern ? Object.keys(mongoErr.keyPattern)[0] : "campo único";
      return { success: false, error: `Ya existe un producto con ese ${field}.` };
    }
    if (mongoErr?.name === "ValidationError") {
      return { success: false, error: `Datos inválidos: ${mongoErr.message || "revisa los campos requeridos."}` };
    }
    if (mongoErr?.name === "CastError") {
      return { success: false, error: "Formato de dato inválido al crear el producto." };
    }
    return { success: false, error: error instanceof Error ? error.message : "No se pudo guardar el producto" };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    if (!mongoose.isValidObjectId(id)) {
      return { success: false, error: "ID de producto inválido." };
    }

    await dbConnect();

    const existing = await Product.findById(id).lean<{ _id: mongoose.Types.ObjectId; name?: string; slug?: string }>();
    if (!existing) {
      return { success: false, error: "El producto no existe o fue eliminado." };
    }

    const updatePayload: Record<string, unknown> = {};

    if (formData.has("name")) {
      const name = String(formData.get("name") || "").trim();
      if (!name) {
        return { success: false, error: "El nombre del producto es obligatorio." };
      }
      updatePayload.name = name;

      if (name !== existing.name) {
        const baseSlug = slugify(name) || `producto-${id.slice(-6)}`;
        let candidateSlug = baseSlug;
        const conflict = await Product.exists({ slug: candidateSlug, _id: { $ne: id } });
        if (conflict) {
          candidateSlug = `${baseSlug}-${id.slice(-4)}`;
          const secondConflict = await Product.exists({ slug: candidateSlug, _id: { $ne: id } });
          if (secondConflict) {
            candidateSlug = `${baseSlug}-${Date.now().toString(36).slice(-4)}`;
          }
        }
        updatePayload.slug = candidateSlug;
      } else if (!existing.slug) {
        updatePayload.slug = slugify(name) || `producto-${id.slice(-6)}`;
      }
    }

    if (formData.has("price")) {
      const rawPrice = String(formData.get("price") ?? "").trim();
      const price = Number(rawPrice);
      if (!rawPrice || !Number.isFinite(price) || price < 0) {
        return { success: false, error: "El precio debe ser un número válido mayor o igual a 0." };
      }
      updatePayload.price = price;
    }

    if (formData.has("category")) {
      const category = String(formData.get("category") || "").trim();
      if (!category) {
        return { success: false, error: "La categoría es obligatoria." };
      }
      updatePayload.category = category;
    }

    if (formData.has("description")) {
      const description = String(formData.get("description") || "").trim();
      if (!description) {
        return { success: false, error: "La descripción del producto es obligatoria." };
      }
      updatePayload.description = description;
    }

    if (formData.has("images") || formData.has("hasImagesField")) {
      const images = formData
        .getAll("images")
        .map((img) => String(img || "").trim())
        .filter((img) => img !== "");
      if (images.length === 0) {
        return { success: false, error: "Debes mantener al menos una imagen del producto." };
      }
      updatePayload.images = images;
    }

    if (formData.has("stock")) {
      const rawStock = String(formData.get("stock") ?? "").trim();
      const stock = Number(rawStock);
      if (!rawStock || !Number.isFinite(stock) || stock < 0) {
        return { success: false, error: "El stock debe ser un número válido mayor o igual a 0." };
      }
      updatePayload.stock = Math.trunc(stock);
    }

    if (formData.has("sku")) {
      updatePayload.sku = String(formData.get("sku") || "").trim();
    }

    if (formData.has("flowerCount")) {
      const flowerCount = parseInt(String(formData.get("flowerCount") || "0"), 10);
      if (Number.isFinite(flowerCount) && flowerCount >= 0) {
        updatePayload.flowerCount = flowerCount;
      }
    }

    if (formData.has("bouquetType")) {
      updatePayload.bouquetType = String(formData.get("bouquetType") || "").trim();
    }

    if (formData.has("badge")) {
      updatePayload.badge = String(formData.get("badge") || "").trim();
    }

    if (formData.has("addons") || formData.has("hasAddonsField")) {
      updatePayload.addons = formData
        .getAll("addons")
        .map((val) => String(val || "").trim())
        .filter((val) => mongoose.isValidObjectId(val));
    }

    if (formData.has("variants") || formData.has("hasVariantsField")) {
      updatePayload.variants = formData
        .getAll("variants")
        .map((val) => String(val || "").trim())
        .filter((val) => mongoose.isValidObjectId(val));
    }

    if (formData.has("availableColors") || formData.has("hasFloralConfig")) {
      updatePayload.availableColors = formData
        .getAll("availableColors")
        .map((val) => String(val || "").trim())
        .filter(Boolean);
    }

    if (formData.has("stemTiersJson")) {
      const stemTiersJson = String(formData.get("stemTiersJson") || "").trim();
      if (stemTiersJson) {
        try {
          const parsed = JSON.parse(stemTiersJson);
          if (Array.isArray(parsed)) {
            updatePayload.stemTiers = parsed;
          }
        } catch {
          return { success: false, error: "Formato inválido en opciones de cantidad de rosas (stem tiers)." };
        }
      } else {
        updatePayload.stemTiers = [];
      }
    }

    if (formData.has("featureLabels") || formData.has("hasFeaturesField")) {
      const featureLabels = formData.getAll("featureLabels").map((v) => String(v || "").trim());
      const featureValues = formData.getAll("featureValues").map((v) => String(v || "").trim());
      updatePayload.features = featureLabels
        .map((label, index) => ({ label, value: featureValues[index] || "" }))
        .filter((f) => f.label && f.value);
    }

    if (Object.keys(updatePayload).length === 0) {
      return { success: false, error: "No se recibieron campos para actualizar." };
    }

    const updated = await Product.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return { success: false, error: "No se encontró el producto para actualizar." };
    }

    revalidatePath("/admin/productos");
    revalidatePath(`/admin/productos/editar/${id}`);
    revalidateSeoRoutes([
      existing.slug,
      updated.slug !== existing.slug ? updated.slug : undefined,
    ]);

    return { success: true, id: updated._id.toString(), slug: updated.slug };
  } catch (error: unknown) {
    console.error("Error al editar:", error);
    const mongoErr = error as { code?: number; keyPattern?: Record<string, unknown>; name?: string; message?: string };
    if (mongoErr?.code === 11000) {
      const field = mongoErr.keyPattern ? Object.keys(mongoErr.keyPattern)[0] : "campo único";
      return { success: false, error: `Ya existe otro producto con ese ${field}.` };
    }
    if (mongoErr?.name === "ValidationError") {
      return { success: false, error: `Datos inválidos: ${mongoErr.message || "revisa los campos requeridos."}` };
    }
    if (mongoErr?.name === "CastError") {
      return { success: false, error: "Formato de dato inválido al actualizar el producto." };
    }
    return {
      success: false,
      error: error instanceof Error ? error.message : "No se pudo actualizar el producto",
    };
  }
}

export async function deleteProduct(id: string) {
  await dbConnect();
  // Soft delete para permitir recuperación en la papelera
  const deleted = await Product.findByIdAndUpdate(
    id,
    {
      isDeleted: true,
      deletedAt: new Date(),
    },
    { new: true }
  ).lean<{ slug?: string }>();
  revalidatePath("/admin/productos");
  revalidatePath("/admin/papelera");
  revalidateSeoRoutes([deleted?.slug]);
}

// --- CARGA MASIVA DE PRODUCTOS ---

export async function createBulkProducts(
  productsData: Array<{
    name: string;
    price: number;
    category: string;
    description?: string;
    images: string[];
    stock?: number;
    sku?: string;
    badge?: string;
    flowerCount?: number;
    bouquetType?: string;
    addons?: string[];
  }>,
  publishImmediately: boolean = false
) {
  try {
    await dbConnect();

    if (!productsData || productsData.length === 0) {
      return { success: false, error: "No se proporcionaron datos de productos." };
    }

    const docsToInsert = productsData.map((prod, index) => {
      const baseName = prod.name || `Arreglo Floral ${index + 1}`;
      const uniqueSuffix = Math.floor(1000 + Math.random() * 9000);
      const uniqueSlug = `${slugify(baseName)}-${uniqueSuffix}`;

      return {
        name: baseName,
        slug: uniqueSlug,
        sku: prod.sku || `ffy-${uniqueSuffix}`,
        description: prod.description || "Hermoso arreglo floral preparado con flores frescas seleccionadas.",
        price: prod.price || 45.0,
        images: (prod.images && prod.images.length > 0) ? prod.images : ["/logo.jpg"],
        stock: prod.stock !== undefined ? prod.stock : 10,
        category: prod.category || "General",
        flowerCount: prod.flowerCount || 0,
        bouquetType: prod.bouquetType || "",
        badge: prod.badge || "",
        addons: prod.addons || [],
        isActive: publishImmediately,
        isDeleted: false,
        createdAt: new Date(),
      };
    });

    const inserted = await Product.insertMany(docsToInsert);
    revalidatePath("/admin/productos");
    revalidatePath("/");
    revalidatePath("/es");
    revalidatePath("/en");

    return {
      success: true,
      count: inserted.length,
      productIds: inserted.map((d) => d._id.toString()),
    };
  } catch (error: any) {
    console.error("Error en createBulkProducts:", error);
    return { success: false, error: error.message || "Error al crear productos en lote." };
  }
}

export async function updateBulkBatch(
  productIds: string[],
  updates: {
    category?: string;
    flowerCount?: number;
    bouquetType?: string;
    price?: number;
    stock?: number;
    badge?: string;
    description?: string;
    addons?: string[];
  }
) {
  try {
    await dbConnect();
    if (!productIds || productIds.length === 0) {
      return { success: false, error: "No se seleccionaron productos para actualizar." };
    }

    const updatePayload: any = {};
    if (updates.category) updatePayload.category = updates.category;
    if (updates.flowerCount !== undefined) updatePayload.flowerCount = updates.flowerCount;
    if (updates.bouquetType !== undefined) updatePayload.bouquetType = updates.bouquetType;
    if (updates.price !== undefined && updates.price >= 0) updatePayload.price = updates.price;
    if (updates.stock !== undefined && updates.stock >= 0) updatePayload.stock = updates.stock;
    if (updates.badge !== undefined) updatePayload.badge = updates.badge;
    if (updates.description) updatePayload.description = updates.description;
    if (updates.addons && Array.isArray(updates.addons)) updatePayload.addons = updates.addons;

    await Product.updateMany(
      { _id: { $in: productIds } },
      { $set: updatePayload }
    );

    revalidatePath("/admin/productos");
    revalidatePath("/");
    revalidatePath("/es");
    revalidatePath("/en");
    return { success: true };
  } catch (error: any) {
    console.error("Error en updateBulkBatch:", error);
    return { success: false, error: error.message || "Error al actualizar lote de productos." };
  }
}

export async function publishBulkBatch(productIds: string[]) {
  try {
    await dbConnect();
    if (!productIds || productIds.length === 0) {
      return { success: false, error: "No se seleccionaron productos para publicar." };
    }

    await Product.updateMany(
      { _id: { $in: productIds } },
      { $set: { isActive: true, isDeleted: false } }
    );

    revalidatePath("/admin/productos");
    revalidatePath("/");
    revalidatePath("/es");
    revalidatePath("/en");
    return { success: true };
  } catch (error: any) {
    console.error("Error en publishBulkBatch:", error);
    return { success: false, error: error.message || "Error al publicar lote de productos." };
  }
}
