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

// Page title, and the PWA settings: the manifest link, the icon and the iPhone "app" mode
export const metadata: Metadata = {
  title: "BazaarHub",
  description: "A small multi-vendor marketplace",
  manifest: "/manifest.json",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
  appleWebApp: { capable: true, title: "BazaarHub", statusBarStyle: "default" },
};

// Colour of the phone's top bar when the app is installed
export const viewport: Viewport = {
  themeColor: "#111827",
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
