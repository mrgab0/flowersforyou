export interface DeliveryOption {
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
    title: "Entrega Estándar 🚚",
    description: "Envío regular garantizado en un rango de 3 horas.",
    estimatedTimeMinutes: 180,
    estimatedTimeLabel: "3 Horas",
    extraPrice: 5.0,
    pricePerMile: 1.25,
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
    extraPrice: 10.0,
    pricePerMile: 2.0,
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
    extraPrice: 15.0,
    pricePerMile: 3.0,
    badge: "Ultra Rápido ⚡",
    iconName: "Zap",
    isActive: true,
  },
  {
    id: "scheduled_morning",
    title: "Entrega Programada (Mañana) ☀️",
    description: "Entrega agendada en turno mañana (8:00 AM - 12:00 PM).",
    estimatedTimeMinutes: 720,
    estimatedTimeLabel: "Turno Mañana (8am - 12pm)",
    extraPrice: 0.0,
    pricePerMile: 1.0,
    badge: "Económico 🌿",
    iconName: "Sun",
    isActive: true,
  },
  {
    id: "scheduled_afternoon",
    title: "Entrega Programada (Tarde) 🌆",
    description: "Entrega agendada en turno tarde (1:00 PM - 6:00 PM).",
    estimatedTimeMinutes: 1080,
    estimatedTimeLabel: "Turno Tarde (1pm - 6pm)",
    extraPrice: 0.0,
    pricePerMile: 1.0,
    badge: "Estándar Gratis",
    iconName: "Clock",
    isActive: true,
  },
  {
    id: "night_surprise",
    title: "Entrega Nocturna / Sorpresa 🌙",
    description: "Despacho especial nocturno para sorpresas (8:00 PM - 10:00 PM).",
    estimatedTimeMinutes: 1200,
    estimatedTimeLabel: "Nocturno (8pm - 10pm)",
    extraPrice: 12.0,
    pricePerMile: 2.5,
    badge: "Especial 🎁",
    iconName: "Moon",
    isActive: true,
  },
  {
    id: "pickup",
    title: "Retiro en Tienda Boutique 🏬",
    description: "Retira personalmente en nuestra sede boutique sin costo adicional.",
    estimatedTimeMinutes: 0,
    estimatedTimeLabel: "Retiro Inmediato",
    extraPrice: 0.0,
    pricePerMile: 0.0,
    badge: "Sin Costo de Envío",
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
