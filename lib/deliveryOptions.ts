export interface DeliveryOption {
  _id?: string;
  id: string;
  title: string;
  description: string;
  estimatedTimeMinutes: number;
  estimatedTimeLabel: string;
  extraPrice: number;
  pricePerMile: number;
  badge?: string;
  iconName: string;
  isActive: boolean;
}

export const SALES_TAX_RATE = 0.0825;

export const DEFAULT_DELIVERY_OPTIONS: DeliveryOption[] = [
  {
    id: "standard_3h",
    title: "Entrega Normal / Estándar 🚚",
    description: "Envío regular garantizado en un rango de 3 horas.",
    estimatedTimeMinutes: 180,
    estimatedTimeLabel: "3 Horas",
    extraPrice: 25.0,
    pricePerMile: 0.0,
    badge: "Popular",
    iconName: "Truck",
    isActive: true,
  },
  {
    id: "express_60min",
    title: "Entrega Rápida Prioritaria 🚀",
    description: "Despacho prioritario en 1 hora aproximadamente.",
    estimatedTimeMinutes: 60,
    estimatedTimeLabel: "1 Hora",
    extraPrice: 35.0,
    pricePerMile: 0.0,
    badge: "Recomendado 🔥",
    iconName: "Rocket",
    isActive: true,
  },
  {
    id: "vip_30min",
    title: "Entrega Express VIP ⚡",
    description: "Entrega prioritaria directa en menos de 30 a 45 minutos.",
    estimatedTimeMinutes: 30,
    estimatedTimeLabel: "30 - 45 Minutos",
    extraPrice: 40.0,
    pricePerMile: 0.0,
    badge: "Ultra Rápido ⚡",
    iconName: "Zap",
    isActive: true,
  },
  {
    id: "pickup",
    title: "Retiro en Tienda Gratis 🏬",
    description: "Retira personalmente en nuestra sede boutique sin costo adicional.",
    estimatedTimeMinutes: 0,
    estimatedTimeLabel: "Retiro Inmediato",
    extraPrice: 0.0,
    pricePerMile: 0.0,
    badge: "Gratis",
    iconName: "Store",
    isActive: true,
  },
];

export interface PriceableCartItem {
  price: number;
  quantity?: number;
  addons?: Array<{ price?: number }>;
}

/**
 * Calcula el precio unitario de un ítem incluyendo todos sus adicionales/accesorios.
 */
export function getCartItemUnitPrice(item: PriceableCartItem): number {
  const base = Number(item?.price) || 0;
  const addonsSum = Array.isArray(item?.addons)
    ? item.addons.reduce((acc, ad) => acc + (Number(ad?.price) || 0), 0)
    : 0;
  return Math.round((base + addonsSum) * 100) / 100;
}

/**
 * Calcula el costo de envío combinando tarifa base + (millas * $/milla).
 */
export function calculateDeliveryFee(
  option: Pick<DeliveryOption, "extraPrice" | "pricePerMile" | "id" | "title">,
  distanceMiles: number = 0
): number {
  const isPickup =
    option.id === "pickup" ||
    option.title.toLowerCase().includes("retiro en tienda");
  if (isPickup) return 0;

  const base = Math.max(0, Number(option.extraPrice) || 0);
  const perMile = Math.max(0, Number(option.pricePerMile) || 0);
  const miles = Math.max(0, Number(distanceMiles) || 0);
  return Math.round((base + miles * perMile) * 100) / 100;
}

/**
 * Calcula subtotal (arreglos + adicionales), impuesto (8.25%), delivery y total final.
 */
export function calculateOrderTotals(
  items: PriceableCartItem[],
  deliveryFee: number = 0,
  discountAmount: number = 0
) {
  const subtotalRaw = (items || []).reduce(
    (acc, item) => acc + getCartItemUnitPrice(item) * (Number(item?.quantity) || 1),
    0
  );
  const subtotal = Math.round(subtotalRaw * 100) / 100;
  const taxableSubtotal = Math.max(0, subtotal - (Number(discountAmount) || 0));
  const taxAmount = Math.round(taxableSubtotal * SALES_TAX_RATE * 100) / 100;
  const safeDeliveryFee = Math.max(0, Math.round((Number(deliveryFee) || 0) * 100) / 100);
  const total = Math.round((taxableSubtotal + taxAmount + safeDeliveryFee) * 100) / 100;

  return {
    subtotal,
    taxAmount,
    deliveryFee: safeDeliveryFee,
    total,
  };
}
