"use client";

import { useEffect, useState } from "react";
import {
  getAllDeliveryOptionsAdmin,
  updateDeliveryOption,
  resetToThreeDefaultDeliveryOptions,
} from "@/lib/actions/delivery";
import { DEFAULT_DELIVERY_OPTIONS, DeliveryOption } from "@/lib/deliveryOptions";
import {
  Truck,
  Save,
  Clock,
  DollarSign,
  Tag,
  CheckCircle2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

export default function DeliveryAdminPage() {
  const [options, setOptions] = useState<DeliveryOption[]>(DEFAULT_DELIVERY_OPTIONS);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    loadDeliveryOptions();
  }, []);

  async function loadDeliveryOptions() {
    setLoading(true);
    setErrorMsg(null);
    const { data } = await getAllDeliveryOptionsAdmin();
    if (data && data.length > 0) {
      setOptions(data);
    }
    setLoading(false);
  }

  async function handleSave(id: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingId(id);
    setErrorMsg(null);

    const formData = new FormData(e.currentTarget);
    const result = await updateDeliveryOption(id, formData);

    setSavingId(null);
    if (result.success) {
      setSavedSuccess(id);
      setTimeout(() => setSavedSuccess(null), 3000);
      await loadDeliveryOptions();
    } else {
      setErrorMsg(result.error || "Error al actualizar la opción de entrega.");
    }
  }

  async function handleResetThree() {
    if (
      !window.confirm(
        "¿Restablecer a las opciones de precio fijo ($25, $35, $40 VIP y Retiro en Tienda Gratis)?"
      )
    ) {
      return;
    }
    setLoading(true);
    const res = await resetToThreeDefaultDeliveryOptions();
    if (!res.success) {
      setErrorMsg(res.error || "No se pudo restablecer.");
    }
    await loadDeliveryOptions();
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1C1C]">
            Gestión de Opciones de Delivery
          </h1>
          <p className="text-xs text-gray-500">
            Configura precio base, costo por milla ($/milla), tiempos y visibilidad en el Checkout.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleResetThree}
            className="bg-pink-50 text-[#D81B60] border border-pink-200 px-4 py-2.5 rounded-full font-bold text-xs hover:bg-pink-100 transition-colors flex items-center gap-1.5"
          >
            <RotateCcw size={14} /> Restablecer ($25 / $35 / $40 / Gratis)
          </button>
          <button
            type="button"
            onClick={loadDeliveryOptions}
            className="bg-gray-100 text-gray-700 px-4 py-2.5 rounded-full font-bold text-xs hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Recargar
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {options.map((option: any) => {
          const docId = option._id || option.id;
          return (
            <form
              key={docId}
              onSubmit={(e) => handleSave(docId, e)}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4 hover:shadow-md transition-all relative"
            >
              {savedSuccess === docId && (
                <div className="absolute top-4 right-4 bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                  <CheckCircle2 size={14} /> ¡Guardado!
                </div>
              )}

              <div className="flex items-center justify-between gap-3 border-b pb-3">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="p-2.5 bg-[#D81B60]/10 text-[#D81B60] rounded-xl shrink-0">
                    <Truck size={20} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <input
                      name="title"
                      defaultValue={option.title}
                      placeholder="Nombre de la entrega"
                      className="font-bold text-sm text-[#1A1C1C] border-b border-transparent hover:border-gray-300 focus:border-[#D81B60] focus:outline-none w-full"
                      required
                    />
                    <span className="text-[10px] text-gray-400 font-bold block uppercase tracking-wider">
                      ID: {option.slugId || option.id || docId}
                    </span>
                  </div>
                </div>

                <label className="flex items-center gap-1.5 text-xs font-bold text-gray-700 shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    name="isActive"
                    defaultChecked={option.isActive !== false}
                    className="accent-[#D81B60] w-4 h-4"
                  />
                  <span>Activa</span>
                </label>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex flex-col gap-1">
                  <label className="font-bold text-gray-600">Descripción</label>
                  <input
                    name="description"
                    defaultValue={option.description}
                    placeholder="Detalles sobre horario o cobertura..."
                    className="p-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-gray-600 flex items-center gap-1">
                      <Clock size={12} className="text-[#D81B60]" /> Tiempo Estimado
                    </label>
                    <input
                      name="estimatedTimeLabel"
                      defaultValue={option.estimatedTimeLabel}
                      placeholder="Ej: 3 Horas"
                      className="p-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-gray-600 flex items-center gap-1">
                      <DollarSign size={12} className="text-[#D81B60]" /> Base ($ USD)
                    </label>
                    <input
                      name="extraPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={option.extraPrice}
                      className="p-2.5 border rounded-xl font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="font-bold text-gray-600 flex items-center gap-1">
                      <DollarSign size={12} className="text-purple-600" /> $/Milla
                    </label>
                    <input
                      name="pricePerMile"
                      type="number"
                      step="0.01"
                      min="0"
                      defaultValue={option.pricePerMile || 0}
                      className="p-2.5 border rounded-xl font-bold text-purple-700 bg-purple-50/40 border-purple-200 focus:outline-none focus:ring-2 focus:ring-purple-400"
                      required
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="font-bold text-gray-600 flex items-center gap-1">
                    <Tag size={12} className="text-[#D81B60]" /> Insignia / Badge (Opcional)
                  </label>
                  <input
                    name="badge"
                    defaultValue={option.badge || ""}
                    placeholder="Ej: Ultra Rápido ⚡, Popular, Gratis"
                    className="p-2.5 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={savingId === docId}
                  className="bg-[#D81B60] text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-[#B0004A] transition-colors shadow-sm disabled:bg-gray-400 flex items-center gap-1.5"
                >
                  <Save size={14} />
                  <span>{savingId === docId ? "Guardando..." : "Guardar Opción"}</span>
                </button>
              </div>
            </form>
          );
        })}
      </div>
    </div>
  );
}
