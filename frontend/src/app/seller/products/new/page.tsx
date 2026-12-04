"use client";
import ProtectedRoute from "@/components/ProtectedRoute";
import SellerProductForm from "@/components/SellerProductForm";

// Seller page: add a new product (the form is shared with the edit page)
export default function NewProductPage() {
  return (
    <ProtectedRoute roles={["seller"]}>
      <h1 className="mt-4 mb-6 font-display text-4xl">Add product</h1>
      <SellerProductForm />
    </ProtectedRoute>
  );
}
