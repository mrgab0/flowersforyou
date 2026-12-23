"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface AddonItemSelection {
  addonId: string;
  name?: string;
  price?: number;
  value?: string;
  customText?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  addons?: AddonItemSelection[];
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Omit<CartItem, 'quantity'>) => void;
  decreaseFromCart: (id: string, addons?: AddonItemSelection[]) => void;
  removeFromCart: (id: string, addons?: AddonItemSelection[]) => void;
  updateAddonCustomText: (
    itemId: string,
    addonId: string,
    customText: string,
    addons?: AddonItemSelection[]
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function isSameCartLine(item: CartItem, id: string, addons?: AddonItemSelection[]) {
  if (item.id !== id) return false;
  if (addons === undefined) return true;
  return JSON.stringify(item.addons || []) === JSON.stringify(addons || []);
}

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem('flower_cart');
      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
    } catch {
      // Ignorar carrito corrupto en localStorage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('flower_cart', JSON.stringify(cartItems));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [cartItems]);

  const addToCart = (product: Omit<CartItem, 'quantity'>) => {
    setCartItems((prev) => {
      const existingItem = prev.find((item) =>
        isSameCartLine(item, product.id, product.addons || [])
      );
      if (existingItem) {
        return prev.map((item) =>
          isSameCartLine(item, product.id, product.addons || [])
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const decreaseFromCart = (id: string, addons?: AddonItemSelection[]) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          isSameCartLine(item, id, addons)
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (id: string, addons?: AddonItemSelection[]) => {
    setCartItems((prev) => prev.filter((item) => !isSameCartLine(item, id, addons)));
  };

  const updateAddonCustomText = (
    itemId: string,
    addonId: string,
    customText: string,
    addons?: AddonItemSelection[]
  ) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (isSameCartLine(item, itemId, addons) && item.addons) {
          const updatedAddons = item.addons.map((ad) =>
            ad.addonId === addonId ? { ...ad, customText } : ad
          );
          return { ...item, addons: updatedAddons };
        }
        return item;
      })
    );
  };

  const clearCart = () => setCartItems([]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        decreaseFromCart,
        removeFromCart,
        updateAddonCustomText,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
};
