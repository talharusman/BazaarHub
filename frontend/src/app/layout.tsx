import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Page title shown in the browser tab
export const metadata: Metadata = {
  title: "BazaarHub",
  description: "A small multi-vendor marketplace",
};

// Layout wraps every page: Navbar on top, page content below
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-6xl flex-1 p-4">{children}</main>
        <Toaster />
      </body>
    </html>
  );
}
