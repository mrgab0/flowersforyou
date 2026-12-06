"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Copy, Check, Tag, Sparkles, ArrowRight } from "lucide-react";

export interface PromoLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  brandEyebrow?: string;
  title?: string;
  badgeLabel?: string;
  headline?: string;
  subtitle?: string;
  promoEndText?: string;
  ctaLabel?: string;
  ctaTargetId?: string;
  locale?: string;
  couponCode?: string;
  discountPercent?: number;
}

export const PromoLightboxModal: React.FC<PromoLightboxModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  brandEyebrow = "FLOWERS FOR YOU • HOUSTON",
  title = "Edición Especial",
  badgeLabel,
  headline,
  subtitle,
  promoEndText,
  ctaLabel,
  ctaTargetId = "catalogo",
  locale = "es",
  couponCode = "FFY3",
  discountPercent = 3,
}) => {
  const [copied, setCopied] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isSpanish = locale === "es";

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted) return null;

  const handleCopy = async () => {
    try {
      let copiedSuccessfully = false;
      if (navigator?.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(couponCode);
          copiedSuccessfully = true;
        } catch {
          // Fallback cuando clipboard API requiere foco explícito
        }
      }

      if (!copiedSuccessfully) {
        const textArea = document.createElement("textarea");
        textArea.value = couponCode;
        textArea.style.position = "fixed";
        textArea.style.opacity = "0";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
      }
    } catch (err) {
      console.warn("Aviso al copiar cupón:", err);
    } finally {
      setCopied(true);
      setShowTooltip(true);
      setTimeout(() => setShowTooltip(false), 3500);
      setTimeout(() => setCopied(false), 5000);
    }
  };

  const handleCtaClick = () => {
    onClose();
    const targetElem = document.getElementById(ctaTargetId);
    if (targetElem) {
      targetElem.scrollIntoView({ behavior: "smooth" });
    } else {
      window.location.hash = ctaTargetId;
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isSpanish ? "Cupón de Descuento Especial" : "Special Discount Coupon"}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl border border-pink-200/70 flex flex-col max-h-[90dvh] animate-in zoom-in-95 duration-200">
        {/* Botón de cierre */}
        <button
          onClick={onClose}
          aria-label={isSpanish ? "Cerrar ventana" : "Close window"}
          className="absolute top-3 right-3 z-30 w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-lg backdrop-blur-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {/* 1. Lightbox superior */}
        <div className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[36dvh] bg-stone-900 overflow-hidden group">
          <img
            src={imageUrl}
            alt={title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30 pointer-events-none" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
            <span className="inline-flex items-center gap-1 bg-[#B0004A]/90 backdrop-blur-md text-pink-100 text-[9.5px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border border-pink-300/30 shadow-md">
              <Sparkles className="w-3 h-3 text-pink-200" />
              <span>{badgeLabel || (isSpanish ? "EDICIÓN ESPECIAL" : "SPECIAL EDITION")}</span>
            </span>
            <span className="inline-flex items-center gap-1 bg-[#D81B60]/95 backdrop-blur-md text-white text-[9.5px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full shadow-md">
              <span>{discountPercent}% OFF</span>
            </span>
          </div>

          <div className="absolute bottom-3 left-4 right-4 z-10 text-white">
            <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-pink-200">
              {brandEyebrow}
            </p>
            <h3 className="text-lg sm:text-xl font-serif font-bold text-white leading-tight drop-shadow-md">
              {title}
            </h3>
          </div>
        </div>

        {/* 2. Copy + Tarjeta de Cupón Interactiva */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          <div className="text-center space-y-1">
            <h4 className="text-base sm:text-lg font-serif font-bold text-[#1A1C1C]">
              {headline || (isSpanish ? "¡Aprovecha Esta Promo!" : "Enjoy This Offer!")}
            </h4>
            <p className="text-xs text-stone-600 max-w-sm mx-auto leading-relaxed">
              {subtitle ||
                (isSpanish
                  ? `Obtén un ${discountPercent}% de descuento especial en tu compra de hoy.`
                  : `Get a special ${discountPercent}% discount on your order today.`)}
            </p>
            {promoEndText && (
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#D81B60] pt-0.5">
                {promoEndText}
              </p>
            )}
          </div>

          {/* Tarjeta de cupón con tooltip flotante */}
          <div className="relative">
            {showTooltip && (
              <div
                className="absolute -top-11 left-1/2 -translate-x-1/2 z-30 bg-[#B0004A] text-white text-xs font-bold px-4 py-2 rounded-full shadow-2xl flex items-center gap-2 animate-bounce border border-pink-300/50 whitespace-nowrap"
                role="status"
                aria-live="polite"
              >
                <Check className="w-4 h-4 text-pink-200 stroke-[3]" />
                <span>{isSpanish ? "¡Código de cupón copiado!" : "Coupon code copied!"}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleCopy}
              className={`w-full text-left relative p-3.5 sm:p-4 rounded-2xl border-2 border-dashed transition-all duration-300 group cursor-pointer ${
                copied
                  ? "border-[#B0004A] bg-pink-50 ring-2 ring-[#D81B60]/20"
                  : "border-pink-300 bg-[#fff5f7] hover:border-[#D81B60] hover:bg-pink-50/90"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center transition-colors ${
                      copied
                        ? "bg-[#D81B60] text-white"
                        : "bg-pink-100 text-[#B0004A] group-hover:scale-105"
                    }`}
                  >
                    {copied ? <Check className="w-5 h-5 stroke-[2.5]" /> : <Tag className="w-5 h-5" />}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                      {isSpanish ? "Cupón de Descuento (Toca para copiar)" : "Discount Coupon (Tap to copy)"}
                    </span>
                    <span className="text-xl sm:text-2xl font-mono font-extrabold tracking-wider text-[#1A1C1C]">
                      {couponCode}
                    </span>
                  </div>
                </div>

                <div
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm ${
                    copied
                      ? "bg-[#D81B60] text-white"
                      : "bg-white text-[#D81B60] group-hover:bg-[#D81B60] group-hover:text-white border border-pink-200"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>{isSpanish ? "¡Copiado!" : "Copied!"}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isSpanish ? "Copiar" : "Copy"}</span>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-2 pt-2 border-t border-pink-200/60 flex items-center justify-between text-[10px] text-stone-500">
                <span>
                  {isSpanish
                    ? `Aplica ${discountPercent}% OFF al pagar en Checkout`
                    : `Applies ${discountPercent}% OFF at Checkout`}
                </span>
                <span className="text-[#B0004A] font-semibold group-hover:underline">
                  {copied
                    ? isSpanish
                      ? "Listo para pegar en tu orden ✓"
                      : "Ready to paste in your order ✓"
                    : isSpanish
                    ? "Click para copiar código"
                    : "Click to copy code"}
                </span>
              </div>
            </button>
          </div>

          {/* 3. Botón CTA */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleCtaClick}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#B0004A] active:bg-[#880E4F] text-white text-xs sm:text-sm font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
            >
              <span>
                {ctaLabel || (isSpanish ? "EXPLORAR CATÁLOGO & USAR CUPÓN" : "SHOP NOW & USE COUPON")}
              </span>
              <ArrowRight className="w-4 h-4 text-pink-100" />
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
