import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { CookieConsent } from "@/components/CookieConsent";
import { CartProvider } from "@/components/shop/Cart/CartContext";
import { PedidoFlotante } from "@/components/shop/PedidoFlotante";
import { ShoppingCartComponent } from "@/components/shop/Cart/ShoppingCart";
import { BUSINESS_INFO, SITE_URL, toAbsoluteUrl } from "@/lib/seo-utils";

const defaultTitle = `${BUSINESS_INFO.name} | Florería en Houston, TX y Entregas el Mismo Día`;
const defaultDescription =
  "Boutique floral en Houston, Texas. Ramos de rosas, arreglos de lujo y delivery el mismo día en 30-45 min, 1h o 3h. Retiro gratis en 6705 Fairway Dr., Houston, TX 77087.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: defaultTitle,
    template: `%s | ${BUSINESS_INFO.shortName}`,
  },
  description: defaultDescription,
  keywords: [
    "florería Houston",
    "flower delivery Houston TX",
    "arreglos florales Houston",
    "ramos de rosas Houston",
    "same day flower delivery Houston",
    "Flowers For You LLC",
  ],
  alternates: {
    canonical: `${SITE_URL}/`,
    languages: {
      "es-US": `${SITE_URL}/es`,
      "en-US": `${SITE_URL}/en`,
      "x-default": `${SITE_URL}/`,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_US",
    alternateLocale: ["en_US"],
    url: `${SITE_URL}/`,
    siteName: BUSINESS_INFO.name,
    title: defaultTitle,
    description: defaultDescription,
    images: [
      {
        url: toAbsoluteUrl(BUSINESS_INFO.logoPath),
        alt: BUSINESS_INFO.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: defaultTitle,
    description: defaultDescription,
    images: [toAbsoluteUrl(BUSINESS_INFO.logoPath)],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GSC_VERIFICATION ||
      "BhIawveJqtfs6Rf6eG3sMWJoWnh5k-E3gTywqcNrn0Q",
    yandex: process.env.NEXT_PUBLIC_YANDEX_VERIFICATION || undefined,
    other: {
      ...(process.env.NEXT_PUBLIC_BING_VERIFICATION
        ? { "msvalidate.01": process.env.NEXT_PUBLIC_BING_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_NAVER_VERIFICATION
        ? { "naver-site-verification": process.env.NEXT_PUBLIC_NAVER_VERIFICATION }
        : {}),
      ...(process.env.NEXT_PUBLIC_BAIDU_VERIFICATION
        ? { "baidu-site-verification": process.env.NEXT_PUBLIC_BAIDU_VERIFICATION }
        : {}),
    },
  },
  icons: {
    icon: "/logo.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID || "G-FXCV019LMD";

  return (
    <html lang="es">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;700;800&family=Plus+Jakarta+Sans:wght@400;500;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" href="/logo.jpg" />
      </head>
      <body className="font-sans antialiased">
        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
            </Script>
          </>
        ) : null}
        <header className="p-4 bg-white shadow-sm">
          <div className="container mx-auto">
            <a href="/" aria-label={BUSINESS_INFO.name}>
              <img
                src="/logo.jpg"
                alt="Flowers For You LLC - Florería en Houston, TX"
                className="h-16"
              />
            </a>
          </div>
        </header>
        <CartProvider>
          <PedidoFlotante />
          <ShoppingCartComponent />
          {children}
          <CookieConsent />
        </CartProvider>
      </body>
    </html>
  );
}
