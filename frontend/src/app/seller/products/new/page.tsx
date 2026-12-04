"use client";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import SellerProductForm from "@/components/SellerProductForm";

// Seller page: add a new product (the form is shared with the edit page)
export default function NewProductPage() {
  return (
    <ProtectedRoute roles={["seller"]}>
      <Link href="/seller/products" className="mt-2 inline-flex h-11 items-center text-sm text-[#7C7267]">← Back to my products</Link>
      <h1 className="font-display text-4xl">Add product</h1>
      <p className="mt-2 mb-6 text-sm text-[#7C7267]">Fill in the details below. Your product is checked by an admin before it goes live.</p>
      <SellerProductForm />
    </ProtectedRoute>
  );
}
