"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { getCartItemUnitPrice } from "@/lib/deliveryOptions";

interface OrderAddon {
  addonId?: string;
  name?: string;
  value?: string;
  price?: number;
  customText?: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  addons?: OrderAddon[];
}

interface OrderSummaryProps {
  items: OrderItem[];
  taxAmount?: number;
  deliveryFee?: number;
  deliveryMethod?: string;
  total?: number;
}

export const OrderSummary = ({
  items,
  taxAmount = 0,
  deliveryFee = 0,
  deliveryMethod,
  total,
}: OrderSummaryProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const itemsSubtotal = (items || []).reduce(
    (acc, item) => acc + getCartItemUnitPrice(item) * (item.quantity || 1),
    0
  );

  return (
    <div className="mb-6">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full p-4 bg-gray-50 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-100 transition-all"
      >
        Revisar tus productos
        {isOpen ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </button>
      
      {isOpen && (
        <div className="mt-2 p-4 border rounded-xl space-y-3 text-left">
          {items.map((item, index) => {
            const lineTotal = getCartItemUnitPrice(item) * (item.quantity || 1);
            return (
              <div key={`${item.id}-${index}`} className="text-sm border-b border-gray-100 pb-2 last:border-0 last:pb-0">
                <div className="flex justify-between">
                  <span className="text-gray-700 font-medium">{item.quantity}x {item.name}</span>
                  <span className="font-bold">${lineTotal.toFixed(2)}</span>
                </div>
                {item.addons && item.addons.length > 0 && (
                  <div className="mt-1 pl-3 space-y-0.5 text-xs text-gray-500">
                    {item.addons.map((ad, aIdx) => (
                      <div key={aIdx}>
                        + {ad.name || ad.value} {ad.price ? `($${Number(ad.price).toFixed(2)})` : ""}
                        {ad.customText ? ` — "${ad.customText}"` : ""}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="pt-2 border-t border-gray-200 space-y-1 text-xs text-gray-600">
            <div className="flex justify-between">
              <span>Subtotal Arreglos &amp; Adicionales:</span>
              <span>${itemsSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Impuestos (Sales Tax 8.25%):</span>
              <span>+${Number(taxAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>{deliveryMethod || "Envío / Delivery"}:</span>
              <span>{Number(deliveryFee || 0) > 0 ? `+$${Number(deliveryFee).toFixed(2)}` : "Gratis"}</span>
            </div>
            {total !== undefined && (
              <div className="flex justify-between text-sm font-extrabold text-[#1A1C1C] pt-1 border-t border-gray-100">
                <span>Total Pagado:</span>
                <span className="text-[#D81B60]">${Number(total).toFixed(2)} USD</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
