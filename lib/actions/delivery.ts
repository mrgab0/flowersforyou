"use server";

import mongoose from "mongoose";
import dbConnect from "@/lib/db";
import { DeliveryOptionModel } from "@/lib/models/DeliveryOption";
import { DEFAULT_DELIVERY_OPTIONS } from "@/lib/deliveryOptions";
import { revalidatePath } from "next/cache";

async function ensureSeeded() {
  const existing = await DeliveryOptionModel.find({}).lean();
  const hasLegacyPerMile = existing.some((d: any) => Number(d.pricePerMile) > 0);

  if (existing.length === 0 || hasLegacyPerMile) {
    await DeliveryOptionModel.deleteMany({});
    const seeded = DEFAULT_DELIVERY_OPTIONS.map((opt, idx) => ({
      slugId: opt.id,
      title: opt.title,
      description: opt.description,
      estimatedTimeMinutes: opt.estimatedTimeMinutes,
      estimatedTimeLabel: opt.estimatedTimeLabel,
      extraPrice: opt.extraPrice,
      pricePerMile: opt.pricePerMile,
      badge: opt.badge || "",
      iconName: opt.iconName,
      isActive: opt.isActive,
      order: idx,
    }));
    await DeliveryOptionModel.insertMany(seeded);
  }
}

function normalizeOption(doc: any) {
  return {
    ...doc,
    _id: doc._id?.toString(),
    id: doc.slugId || doc._id?.toString(),
  };
}

export async function getDeliveryOptions() {
  try {
    await dbConnect();
    await ensureSeeded();

    const options = await DeliveryOptionModel.find({ isActive: { $ne: false } })
      .sort({ order: 1 })
      .lean();

    const serialized = JSON.parse(JSON.stringify(options)).map(normalizeOption);
    return { success: true, data: serialized };
  } catch (error) {
    console.error("Error al obtener opciones de entrega:", error);
    return { success: false, data: DEFAULT_DELIVERY_OPTIONS };
  }
}

export async function getAllDeliveryOptionsAdmin() {
  try {
    await dbConnect();
    await ensureSeeded();

    const options = await DeliveryOptionModel.find({}).sort({ order: 1 }).lean();
    const serialized = JSON.parse(JSON.stringify(options)).map(normalizeOption);
    return { success: true, data: serialized };
  } catch (error) {
    console.error("Error al obtener opciones de entrega admin:", error);
    return { success: false, data: DEFAULT_DELIVERY_OPTIONS };
  }
}

export async function updateDeliveryOption(id: string, formData: FormData) {
  try {
    if (!mongoose.isValidObjectId(id)) {
      return { success: false, error: "ID de opción de entrega inválido." };
    }

    await dbConnect();
    const title = String(formData.get("title") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const estimatedTimeLabel = String(formData.get("estimatedTimeLabel") || "").trim();
    const extraPrice = Number(formData.get("extraPrice"));
    const pricePerMile = Number(formData.get("pricePerMile"));
    const badge = String(formData.get("badge") || "").trim();
    const isActive = formData.get("isActive") === "on" || formData.get("isActive") === "true";

    if (!title || !estimatedTimeLabel) {
      return { success: false, error: "Título y tiempo estimado son obligatorios." };
    }

    await DeliveryOptionModel.findByIdAndUpdate(id, {
      title,
      description,
      estimatedTimeLabel,
      extraPrice: Number.isFinite(extraPrice) && extraPrice >= 0 ? extraPrice : 0,
      pricePerMile: Number.isFinite(pricePerMile) && pricePerMile >= 0 ? pricePerMile : 0,
      badge,
      isActive,
    });

    revalidatePath("/admin/entregas");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar opción de entrega:", error);
    return { success: false, error: "Error al actualizar la opción de entrega." };
  }
}

export async function resetToThreeDefaultDeliveryOptions() {
  try {
    await dbConnect();
    await DeliveryOptionModel.deleteMany({});
    await ensureSeeded();
    revalidatePath("/admin/entregas");
    revalidatePath("/checkout");
    return { success: true };
  } catch (error) {
    console.error("Error al restablecer opciones de entrega:", error);
    return { success: false, error: "No se pudieron restablecer las 3 opciones." };
  }
}
