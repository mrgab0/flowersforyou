"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle, Save, Loader2, Eye } from "lucide-react";
import { updateProduct } from "@/lib/actions/product";
import { ProductNameSkuInputs } from "@/components/admin/ProductNameSkuInputs";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ProductFloralConfigurator } from "@/components/admin/ProductFloralConfigurator";
import { AdminAddonManager } from "@/components/admin/AdminAddonManager";

const DEFAULT_CATEGORIES = [
  "Rosas de Lujo",
  "Bouquets & Cajas",
  "Ramos Gigantes",
  "Flores Exóticas",
  "Cumpleaños",
  "Aniversario",
  "Condolencias",
  "General",
];

const BADGES = [
  { value: "", label: "Sin distintivo" },
  { value: "Bestsellers", label: "Bestseller" },
  { value: "Luxury", label: "Luxury" },
  { value: "Popular!", label: "Popular!" },
  { value: "Oferta", label: "Oferta" },
  { value: "Nuevo", label: "Nuevo" },
];

export interface EditableProduct {
  _id: string;
  name: string;
  slug: string;
  sku?: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
  category: string;
  badge?: string;
  addons: any[];
  availableColors: string[];
  stemTiers: Array<{ label: string; stems: number; price: number }>;
  pricePerExtraRose?: number;
}

interface EditProductFormProps {
  product: EditableProduct;
  allAddons: any[];
}

export function EditProductForm({ product, allAddons }: EditProductFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [currentSlug, setCurrentSlug] = useState<string>(product.slug || "");

  const categoryOptions = DEFAULT_CATEGORIES.includes(product.category)
    ? DEFAULT_CATEGORIES
    : [product.category, ...DEFAULT_CATEGORIES].filter(Boolean);

  const badgeOptions = BADGES.some((b) => b.value === (product.badge || ""))
    ? BADGES
    : [{ value: product.badge || "", label: product.badge || "" }, ...BADGES];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const formData = new FormData(e.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const sku = String(formData.get("sku") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const priceRaw = String(formData.get("price") || "").trim();
    const stockRaw = String(formData.get("stock") || "").trim();
    const images = formData
      .getAll("images")
      .map((img) => String(img || "").trim())
      .filter(Boolean);

    if (!name) {
      setErrorMsg("El nombre del producto es obligatorio.");
      return;
    }
    if (!sku) {
      setErrorMsg("El SKU del producto es obligatorio.");
      return;
    }
    if (!description) {
      setErrorMsg("La descripción del producto es obligatoria.");
      return;
    }
    const price = Number(priceRaw);
    if (!priceRaw || !Number.isFinite(price) || price < 0) {
      setErrorMsg("Ingresa un precio válido mayor o igual a 0.");
      return;
    }
    const stock = Number(stockRaw);
    if (!stockRaw || !Number.isFinite(stock) || stock < 0) {
      setErrorMsg("Ingresa un stock válido mayor o igual a 0.");
      return;
    }
    if (images.length === 0) {
      setErrorMsg("Debes mantener al menos una imagen del producto.");
      return;
    }

    setSaving(true);
    try {
      const result = await updateProduct(product._id, formData);

      if (!result || !result.success) {
        setErrorMsg(result?.error || "No se pudieron guardar los cambios. Intenta de nuevo.");
        return;
      }

      if (result.slug) {
        setCurrentSlug(result.slug);
      }
      setSuccessMsg("¡Cambios guardados correctamente en la base de datos!");
      router.refresh();
    } catch (error) {
      console.error("Error al guardar cambios del producto:", error);
      const message =
        error instanceof Error ? error.message : "Error de conexión al guardar los cambios.";
      if (message.toLowerCase().includes("body") || message.includes("413") || message.toLowerCase().includes("limit")) {
        setErrorMsg(
          "Las imágenes son demasiado pesadas para enviarse juntas. Reduce el tamaño o cantidad de fotos e intenta de nuevo."
        );
      } else {
        setErrorMsg(`Error al guardar cambios: ${message}`);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-sm border border-stone-200 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-stone-100">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/productos"
            className="p-2 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-xl transition"
            title="Volver al listado"
          >
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h2 className="text-2xl font-black text-stone-900">Editar Producto</h2>
            <p className="text-xs text-stone-500">
              Actualiza datos, fotos, tonos y adicionales sin perder la configuración existente.
            </p>
          </div>
        </div>

        {currentSlug && (
          <Link
            href={`/productos/${currentSlug}`}
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 rounded-xl bg-stone-100 text-stone-700 hover:bg-stone-200 transition"
          >
            <Eye size={14} />
            <span>Ver ficha</span>
          </Link>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <Link
            href="/admin/productos"
            className="text-xs font-bold underline hover:text-emerald-950"
          >
            Volver a Productos →
          </Link>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Banderas explícitas para actualización parcial segura en updateProduct */}
        <input type="hidden" name="hasImagesField" value="1" />
        <input type="hidden" name="hasAddonsField" value="1" />
        <input type="hidden" name="hasFloralConfig" value="1" />

        <ProductNameSkuInputs
          initialName={product.name}
          initialSku={product.sku || ""}
          isEditMode={true}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-stone-700">Precio ($ USD) *</label>
            <input
              name="price"
              type="number"
              step="0.01"
              min="0"
              defaultValue={product.price}
              placeholder="85.00"
              className="p-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60] font-black text-stone-900"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-stone-700">Stock / Cantidad Total *</label>
            <input
              name="stock"
              type="number"
              min="0"
              defaultValue={product.stock ?? 0}
              placeholder="10"
              className="p-3 border border-stone-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-stone-700">Categoría *</label>
            <select
              name="category"
              defaultValue={product.category}
              className="p-3 border border-stone-200 rounded-xl bg-white focus:outline-none focus:border-[#D81B60]"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-stone-700">Distintivo / Badge (Opcional)</label>
            <select
              name="badge"
              defaultValue={product.badge || ""}
              className="p-3 border border-stone-200 rounded-xl bg-white focus:outline-none focus:border-[#D81B60]"
            >
              {badgeOptions.map((badge) => (
                <option key={badge.value || "none"} value={badge.value}>
                  {badge.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-bold text-stone-700">Descripción del Producto *</label>
          <textarea
            name="description"
            defaultValue={product.description}
            placeholder="Detalles sobre el diseño floral..."
            className="p-3 border border-stone-200 rounded-xl h-32 focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
          />
        </div>

        <ImageUploader defaultImages={product.images || []} maxImages={7} />

        <ProductFloralConfigurator
          initialColors={product.availableColors || []}
          initialStemTiers={product.stemTiers || []}
          initialPricePerExtraRose={product.pricePerExtraRose}
        />

        <AdminAddonManager availableAddons={allAddons} initialAddons={product.addons || []} />

        <div className="flex flex-wrap gap-3 pt-4 border-t border-stone-100">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-[#D81B60] text-white px-8 py-3 rounded-full font-bold text-sm hover:bg-[#B0004A] transition-colors shadow-md disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            <span>{saving ? "Guardando Cambios..." : "Guardar Cambios"}</span>
          </button>

          <Link
            href="/admin/productos"
            className="bg-stone-100 text-stone-700 px-8 py-3 rounded-full font-bold text-sm hover:bg-stone-200 transition-colors"
          >
            Cancelar
          </Link>
        </div>
      </form>
    </div>
  );
}
