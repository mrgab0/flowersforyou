"use client";

import { useCart } from "@/components/shop/Cart/CartContext";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { createOrder } from "@/lib/actions/order";
import {
  DEFAULT_DELIVERY_OPTIONS,
  calculateOrderTotals,
  getCartItemUnitPrice,
} from "@/lib/deliveryOptions";
import { AlertCircle, Truck, Store, Mail, MessageSquareHeart } from "lucide-react";

const PaymentLogos = {
  zelle: (
    <svg viewBox="0 0 38 24" width="38" height="24" className="w-8 h-auto">
      <path d="M0 0h38v24H0z" fill="#6d2277" />
      <path d="M10 5h18v3l-10 8h10v5H10v-3l10-8H10z" fill="#fff" />
    </svg>
  ),
  paypal: (
    <svg viewBox="0 0 38 24" width="38" height="24" className="w-8 h-auto">
      <path d="M0 0h38v24H0z" fill="#003087" />
      <path d="M10 5h18v14H10z" fill="#009cde" />
    </svg>
  ),
  gpay: (
    <svg viewBox="0 0 38 24" width="38" height="24" className="w-8 h-auto">
      <rect width="38" height="24" fill="#4285F4" />
      <path d="M10 12h18v2H10z" fill="#fff" />
    </svg>
  ),
  venmo: (
    <svg viewBox="0 0 38 24" width="38" height="24" className="w-8 h-auto">
      <rect width="38" height="24" fill="#3D95CE" />
    </svg>
  ),
  efectivo: (
    <svg viewBox="0 0 38 24" width="38" height="24" className="w-8 h-auto">
      <rect width="38" height="24" fill="#22C55E" />
    </svg>
  ),
};

const STORE_ADDRESS = "Retiro en tienda: 6705 Fairway Dr, Houston, TX 77087";

export default function CheckoutPage() {
  const { cartItems, clearCart, updateAddonCustomText } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState("");
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string>(
    DEFAULT_DELIVERY_OPTIONS[0].id
  );

  // Estados para el auto-llenado controlado
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [cardMessage, setCardMessage] = useState("");

  useEffect(() => {
    try {
      setName(localStorage.getItem("customerName") || "");
      setEmail(localStorage.getItem("customerEmail") || "");
      setPhone(localStorage.getItem("customerPhone") || "");
      setAddress(localStorage.getItem("customerAddress") || "");
    } catch {
      // Ignorar si localStorage no está disponible
    }
  }, []);

  const selectedDelivery =
    DEFAULT_DELIVERY_OPTIONS.find((opt) => opt.id === selectedDeliveryId) ||
    DEFAULT_DELIVERY_OPTIONS[0];

  const isPickup = selectedDelivery.id === "pickup";

  const { subtotal, taxAmount, deliveryFee, total } = calculateOrderTotals(
    cartItems,
    selectedDelivery.extraPrice
  );

  const paymentMethods = [
    { id: "zelle", label: "Zelle" },
    { id: "paypal", label: "PayPal" },
    { id: "gpay", label: "Google Pay" },
    { id: "venmo", label: "Venmo" },
    { id: "efectivo", label: "Efectivo" },
  ];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    if (cartItems.length === 0) {
      setErrorMsg("Tu carrito está vacío. Agrega al menos un arreglo antes de confirmar.");
      return;
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedAddress = isPickup
      ? address.trim() || STORE_ADDRESS
      : address.trim();

    if (!trimmedName) {
      setErrorMsg("Ingresa tu nombre completo.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMsg("Ingresa un correo electrónico válido para enviarte la confirmación.");
      return;
    }
    if (!trimmedPhone) {
      setErrorMsg("Ingresa un teléfono o WhatsApp de contacto.");
      return;
    }
    if (!isPickup && !trimmedAddress) {
      setErrorMsg("Ingresa la dirección de entrega.");
      return;
    }
    if (!selectedPayment) {
      setErrorMsg("Selecciona un método de pago.");
      return;
    }

    const data = new FormData(e.currentTarget);
    const paymentRefRaw = data.get("paymentRef")?.toString().trim() || "";
    if (selectedPayment !== "efectivo" && !paymentRefRaw) {
      setErrorMsg("Ingresa el número de referencia de pago.");
      return;
    }

    const googleMapsUrl = trimmedAddress
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmedAddress)}`
      : "";

    const orderData = {
      customerName: trimmedName,
      customerEmail: trimmedEmail,
      customerPhone: trimmedPhone,
      address: trimmedAddress,
      googleMapsUrl,
      deliveryId: selectedDelivery.id,
      deliveryMethod: selectedDelivery.title,
      deliveryFee,
      taxAmount,
      cardMessage: cardMessage.trim(),
      paymentMethod: selectedPayment,
      paymentRef: selectedPayment === "efectivo" ? "Efectivo al recibir" : paymentRefRaw,
      items: cartItems,
      total,
    };

    setLoading(true);
    try {
      const existingOrderId = localStorage.getItem("lastOrderId") || undefined;
      const result = await createOrder(orderData, existingOrderId);

      if (result.success && result.orderId) {
        clearCart();
        try {
          localStorage.setItem("lastOrderId", result.orderId);
          localStorage.setItem("customerName", orderData.customerName);
          localStorage.setItem("customerEmail", orderData.customerEmail);
          localStorage.setItem("customerPhone", orderData.customerPhone);
          if (!isPickup) {
            localStorage.setItem("customerAddress", orderData.address);
          }
        } catch {
          // Ignorar errores de localStorage
        }

        router.push(`/checkout/confirmacion?orderId=${result.orderId}`);
      } else {
        setErrorMsg(result.error || "Error al procesar el pedido. Intenta de nuevo.");
      }
    } catch (err) {
      console.error("Error enviando pedido:", err);
      setErrorMsg("Error de conexión al procesar el pedido. Intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-20 max-w-6xl">
      <h1 className="text-3xl sm:text-4xl font-serif font-bold mb-8 sm:mb-12 text-[#1A1C1C]">
        Checkout
      </h1>

      {errorMsg && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
        >
          <AlertCircle size={18} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid md:grid-cols-12 gap-8">
        {/* Formulario de Datos */}
        <div className="md:col-span-7 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[#1A1C1C]">
            1. Datos del Comprador y Entrega
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <input
              name="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nombre Completo *"
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
              required
            />

            <div className="relative">
              <Mail size={16} className="absolute left-3.5 top-3.5 text-gray-400" />
              <input
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Correo Electrónico (para confirmación del pedido) *"
                className="w-full pl-10 pr-3 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                required
              />
            </div>

            <input
              name="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Teléfono / WhatsApp *"
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
              required
            />

            {/* Opciones de Delivery */}
            <div className="pt-2 space-y-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <Truck size={16} className="text-[#D81B60]" />
                <span>2. Opciones de Delivery / Entrega</span>
              </h3>
              <div className="grid grid-cols-1 gap-2.5">
                {DEFAULT_DELIVERY_OPTIONS.filter((opt) => opt.isActive).map((opt) => {
                  const isSelected = selectedDeliveryId === opt.id;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-start justify-between gap-3 p-3.5 border-2 rounded-xl cursor-pointer transition-all ${
                        isSelected
                          ? "border-[#D81B60] bg-[#FDF2F7]"
                          : "border-gray-200 hover:border-pink-200"
                      }`}
                    >
                      <div className="flex items-start gap-2.5">
                        <input
                          type="radio"
                          name="deliveryOption"
                          value={opt.id}
                          checked={isSelected}
                          onChange={() => setSelectedDeliveryId(opt.id)}
                          className="mt-1 accent-[#D81B60]"
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-[#1A1C1C]">
                              {opt.title}
                            </span>
                            {opt.badge && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white border border-pink-200 text-[#D81B60]">
                                {opt.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5">{opt.description}</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-sm text-[#D81B60] shrink-0">
                        {opt.extraPrice > 0 ? `+$${opt.extraPrice.toFixed(2)}` : "Gratis"}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {isPickup ? (
              <div className="p-3.5 rounded-xl bg-pink-50/70 border border-pink-200 text-xs text-gray-700 flex items-start gap-2">
                <Store size={16} className="text-[#D81B60] shrink-0 mt-0.5" />
                <span>
                  Retirarás en <strong>6705 Fairway Dr, Houston, TX 77087</strong>.
                </span>
              </div>
            ) : (
              <textarea
                name="address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Dirección de Envío Completa (calle, número, apto, ciudad, ZIP) *"
                className="w-full p-3 border rounded-xl h-24 focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
                required
              />
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-500 flex items-center gap-1.5">
                <MessageSquareHeart size={14} className="text-[#D81B60]" />
                <span>Dedicatoria para tarjeta (Opcional)</span>
              </label>
              <textarea
                name="cardMessage"
                value={cardMessage}
                onChange={(e) => setCardMessage(e.target.value)}
                placeholder="Escribe el mensaje que irá impreso en la tarjeta..."
                className="w-full p-3 border rounded-xl h-20 text-sm focus:outline-none focus:ring-2 focus:ring-[#D81B60]/20 focus:border-[#D81B60]"
              />
            </div>

            {/* Información de Pago */}
            <div className="pt-2 space-y-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-gray-500">
                3. Información de Pago
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {paymentMethods.map((method) => (
                  <label
                    key={method.id}
                    className={`relative flex flex-col items-center p-4 border-2 rounded-xl cursor-pointer transition-all ${
                      selectedPayment === method.id
                        ? "border-[#D81B60] bg-[#FDF2F7]"
                        : "border-gray-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method.id}
                      className="peer sr-only"
                      required
                      onChange={() => setSelectedPayment(method.id)}
                    />
                    <div className="mb-2">
                      {PaymentLogos[method.id as keyof typeof PaymentLogos]}
                    </div>
                    <span className="text-xs font-bold uppercase">{method.label}</span>
                    <div className="absolute top-2 right-2 w-4 h-4 rounded-full border-2 border-gray-300 peer-checked:border-[#D81B60] peer-checked:bg-[#D81B60]" />
                  </label>
                ))}
              </div>

              <input
                name="paymentRef"
                placeholder={
                  selectedPayment === "efectivo"
                    ? "No requerido en efectivo"
                    : "Número de Referencia de Pago *"
                }
                className="w-full p-3 border rounded-xl mt-2"
                disabled={selectedPayment === "efectivo"}
                required={selectedPayment !== "efectivo"}
              />
            </div>

            <button
              type="submit"
              disabled={loading || cartItems.length === 0}
              className="w-full bg-[#D81B60] text-white py-4 rounded-xl font-bold hover:bg-[#B0004A] disabled:bg-gray-400 transition-colors"
            >
              {loading
                ? "Procesando..."
                : `Confirmar Pedido • $${total.toFixed(2)} USD`}
            </button>
          </form>
        </div>

        {/* Resumen del Pedido */}
        <div className="md:col-span-5 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100 h-fit">
          <h2 className="text-xl sm:text-2xl font-bold mb-6 text-[#1A1C1C]">Tu Pedido</h2>

          {cartItems.length === 0 ? (
            <p className="text-sm text-gray-500">Tu carrito está vacío.</p>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => {
                const unitPrice = getCartItemUnitPrice(item);
                const lineTotal = unitPrice * item.quantity;

                return (
                  <div
                    key={`${item.id}-${JSON.stringify(item.addons)}`}
                    className="border-b border-gray-100 pb-3 text-sm space-y-1.5"
                  >
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-[#1A1C1C]">
                        {item.quantity}x {item.name}
                      </span>
                      <span className="font-bold text-[#1A1C1C] shrink-0">
                        ${lineTotal.toFixed(2)}
                      </span>
                    </div>

                    {item.addons && item.addons.length > 0 && (
                      <div className="pl-3 space-y-1 text-xs text-gray-500">
                        {item.addons.map((addon, idx) => (
                          <div key={`${addon.addonId}-${idx}`} className="space-y-1">
                            <div className="flex justify-between">
                              <span>+ {addon.name || addon.value}</span>
                              <span>
                                {addon.price
                                  ? `+$${(Number(addon.price) * item.quantity).toFixed(2)}`
                                  : "Incluido"}
                              </span>
                            </div>
                            {((addon.name || "").toLowerCase().includes("tarjeta") ||
                              (addon.name || "").toLowerCase().includes("liston")) && (
                              <input
                                type="text"
                                value={addon.customText || ""}
                                onChange={(e) =>
                                  updateAddonCustomText(
                                    item.id,
                                    addon.addonId,
                                    e.target.value,
                                    item.addons
                                  )
                                }
                                placeholder="Dedicatoria para este adicional..."
                                className="w-full text-[11px] p-1.5 border rounded-lg"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-3 space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                  <span>Subtotal (Arreglos &amp; Adicionales)</span>
                  <span className="font-semibold text-[#1A1C1C]">
                    ${subtotal.toFixed(2)}
                  </span>
                </div>

                <div className="flex justify-between text-purple-700">
                  <span>Impuestos de Ley (Sales Tax 8.25%)</span>
                  <span className="font-semibold">+${taxAmount.toFixed(2)}</span>
                </div>

                <div className="flex justify-between">
                  <span>{selectedDelivery.title}</span>
                  <span className="font-semibold text-[#D81B60]">
                    {deliveryFee > 0 ? `+$${deliveryFee.toFixed(2)}` : "Gratis"}
                  </span>
                </div>
              </div>

              <div className="border-t pt-4 flex justify-between font-extrabold text-lg text-[#1A1C1C]">
                <span>Total Final</span>
                <span className="text-[#D81B60]">${total.toFixed(2)} USD</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
