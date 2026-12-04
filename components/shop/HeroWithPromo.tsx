"use client";

import React, { useState, useEffect } from "react";
import { PromoLightboxModal } from "@/components/shop/PromoLightboxModal";

// Vigencia de promoción (ajustar según temporada)
const PROMO_END_TIMESTAMP = new Date("2026-12-23T23:59:59-06:00").getTime();

const PROMO_THEMES = [
  {
    id: "holiday",
    imageUrl: "https://images.unsplash.com/photo-1548695607-9c73430ba065?auto=format&fit=crop&q=80&w=1000",
    badgeEs: "HOLIDAY SEASON",
    badgeEn: "HOLIDAY SEASON",
    titleEs: "Colección Holiday • 15% OFF",
    titleEn: "Holiday Collection • 15% OFF",
    headlineEs: "Regala Algo Especial Esta Temporada ♡",
    headlineEn: "Holiday Gifting Edition ♡",
    subtitleEs: "Aprovecha 15% de descuento en arreglos florales seleccionados.",
    subtitleEn: "Enjoy 15% off selected floral arrangements this holiday season.",
  },
  {
    id: "winter",
    imageUrl: "https://images.unsplash.com/photo-1582794543139-8ac9cb0f7b11?auto=format&fit=crop&q=80&w=1000",
    badgeEs: "WINTER EDITION",
    badgeEn: "WINTER EDITION",
    titleEs: "Edición Invierno • 15% OFF",
    titleEn: "Winter Edition • 15% OFF",
    headlineEs: "Colección de Invierno Flowers For You ♡",
    headlineEn: "Winter Collection Flowers For You ♡",
    subtitleEs: "Diseños de temporada con 15% OFF usando el cupón hoy.",
    subtitleEn: "Seasonal designs with 15% OFF using your code today.",
  },
  {
    id: "vip",
    imageUrl: "https://images.unsplash.com/photo-1563241527-3004b7be0ffd?auto=format&fit=crop&q=80&w=1000",
    badgeEs: "BIENVENIDA VIP",
    badgeEn: "VIP WELCOME GIFT",
    titleEs: "Beneficio VIP • 15% OFF",
    titleEn: "VIP Benefit • 15% OFF",
    headlineEs: "Un Regalo de Bienvenida Para Ti ♡",
    headlineEn: "A Welcome Gift For You ♡",
    subtitleEs: "Disfruta 15% de descuento en tu compra de hoy.",
    subtitleEn: "Enjoy 15% off your order today.",
  },
];

export function HeroWithPromo({ locale = "es" }: { locale?: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [themeIndex, setThemeIndex] = useState(0);
  const [isPromoActive, setIsPromoActive] = useState(true);

  const isSpanish = locale === "es";

  useEffect(() => {
    const active = Date.now() <= PROMO_END_TIMESTAMP;
    setIsPromoActive(active);
    setThemeIndex(Math.floor(Math.random() * PROMO_THEMES.length));

    if (!active) return;

    const timer = setTimeout(() => setIsOpen(true), 800);
    return () => clearTimeout(timer);
  }, []);

  const theme = PROMO_THEMES[themeIndex] || PROMO_THEMES[0];

  if (!isPromoActive) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-4 inline-flex items-center gap-2 bg-pink-50 hover:bg-pink-100 text-[#D81B60] border border-pink-200 px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-sm transition-all hover:scale-105 active:scale-95"
      >
        <span>🏷️ 15% OFF • Ver Cupón</span>
      </button>

      <PromoLightboxModal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        imageUrl={theme.imageUrl}
        brandEyebrow="FLOWERS FOR YOU • HOUSTON"
        title={isSpanish ? theme.titleEs : theme.titleEn}
        badgeLabel={isSpanish ? theme.badgeEs : theme.badgeEn}
        headline={isSpanish ? theme.headlineEs : theme.headlineEn}
        subtitle={isSpanish ? theme.subtitleEs : theme.subtitleEn}
        promoEndText={isSpanish ? "Válido hasta el 23 de diciembre" : "Valid through December 23"}
        ctaLabel={isSpanish ? "VER CATÁLOGO & USAR CUPÓN" : "SHOP NOW & USE COUPON"}
        ctaTargetId="catalogo"
        locale={locale}
        couponCode="FFY15"
        discountPercent={15}
      />
    </>
  );
}
