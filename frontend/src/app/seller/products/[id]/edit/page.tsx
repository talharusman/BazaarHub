"use client";
import { Suspense, use } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import SellerProductForm from "@/components/SellerProductForm";

type EditProps = { params: Promise<{ id: string }> };

// Reads the product id from the address (/seller/products/<id>/edit) and shows the form.
// In this Next.js version params is a Promise, so we read it with use().
function EditProduct({ params }: EditProps) {
  const { id } = use(params);

  return (
    <ProtectedRoute roles={["seller"]}>
      <h1 className="mt-4 mb-6 font-display text-4xl">Edit product</h1>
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
