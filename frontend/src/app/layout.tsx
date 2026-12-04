import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";
import Navbar, { Footer } from "@/components/Navbar";
import RegisterSW from "@/components/RegisterSW";
import { Toaster } from "@/components/ui/sonner";

// The variable is called --font-sans because shadcn's globals.css uses that name
const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Font for headings and prices
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const description =
  "BazaarHub is a multi-vendor furniture marketplace. Choose your colour, size and extras, see the price update, and follow your order.";

// Page title and description for search engines, the share picture, the icons and the PWA settings
export const metadata: Metadata = {
  // The site's address, put in front of share pictures
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "BazaarHub | Furniture marketplace",
  description,
  applicationName: "BazaarHub",
  keywords: ["furniture", "divan beds", "bed frames", "marketplace", "BazaarHub"],
  openGraph: {
    type: "website",
    siteName: "BazaarHub",
    title: "BazaarHub | Furniture marketplace",
    description,
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "BazaarHub" }],
  },
  twitter: { card: "summary_large_image", title: "BazaarHub | Furniture marketplace", description, images: ["/og-image.png"] },
  manifest: "/manifest.json",
  // favicon.ico in this folder is added by Next.js on its own
  icons: { icon: [{ url: "/logo.svg", type: "image/svg+xml" }], apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "BazaarHub", statusBarStyle: "default" },
};

// Colour of the phone's top bar when the app is installed
export const viewport: Viewport = {
  themeColor: "#23201D",
};

// Layout wraps every page: Navbar on top, page content below
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {/* Suspense is needed because the Navbar reads the current URL */}
        <Suspense>
          <Navbar />
        </Suspense>
        <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
        <Suspense>
          <Footer />
        </Suspense>
        <Toaster />
        <RegisterSW />
      </body>
    </html>
  );
}
