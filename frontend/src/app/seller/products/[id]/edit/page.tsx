"use client";
import { Suspense, use } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import SellerProductForm from "@/components/SellerProductForm";

type EditProps = { params: Promise<{ id: string }> };

// Reads the product id from the address (/seller/products/<id>/edit) and shows the form.
// In this Next.js version params is a Promise, so we read it with use().
function EditProduct({ params }: EditProps) {
  const { id } = use(params);

  return (
    <ProtectedRoute roles={["seller"]}>
      <Link href="/seller/products" className="mt-2 inline-flex h-11 items-center text-sm text-[#7C7267]">← Back to my products</Link>
      <h1 className="font-display text-4xl">Edit product</h1>
      <p className="mt-2 mb-6 text-sm text-[#7C7267]">Fill in the details below. Your product is checked by an admin before it goes live.</p>
      <SellerProductForm productId={id} />
    </ProtectedRoute>
  );
}

// Seller page: edit one product. Suspense shows "Loading..." while Next.js reads params.
export default function EditProductPage({ params }: EditProps) {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <EditProduct params={params} />
    </Suspense>
  );
}
