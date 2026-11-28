import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppProviders } from "@/components/providers/AppProviders";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceWorkerRegistrar } from "@/components/pwa/ServiceWorkerRegistrar";
import { ZapataBotWidget } from "@/components/bot/ZapataBotWidget";

export const metadata: Metadata = {
  title: {
    default: "ZAPATA Shop — Mode Premium Africaine | L'Or dans la Nuit",
    template: "%s | ZAPATA Shop",
  },
  description:
    "Maison de mode premium basée au Cameroun : sneakers d'exception, chaussures de luxe, prêt-à-porter, tenues traditionnelles modernes, parfums et accessoires pour le Cameroun, l'Afrique et l'Europe.",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ZAPATA Shop",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090B" },
    { media: "(prefers-color-scheme: light)", color: "#F6F2EA" },
  ],
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" data-theme="dark" suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col antialiased">
        <AppProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[var(--color-gold)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#09090B]"
          >
            Aller au contenu principal
          </a>
          <ServiceWorkerRegistrar />
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <ZapataBotWidget />
          <Footer />
        </AppProviders>
      </body>
    </html>
  );
}
