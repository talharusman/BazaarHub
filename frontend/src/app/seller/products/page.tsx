"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Product } from "@/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// The list of my products, with a button to add a new one
function SellerProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<Product[]>("/products/mine")
      .then(setProducts)
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My products</h1>
        <Link href="/seller/products/new" className={buttonVariants({ className: "h-11" })}>
          Add product
        </Link>
      </div>

      {loading && <p>Loading...</p>}
      {!loading && products.length === 0 && <p>You have no products yet.</p>}

      <ul className="space-y-2">
        {products.map((p) => (
          <li key={p._id} className="flex items-center justify-between gap-2 rounded-md border p-3">
            <div className="min-w-0">
              <p className="truncate font-medium">{p.title}</p>
              <p className="text-sm text-gray-500">£{p.basePrice.toFixed(2)} base price</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={p.status === "approved" ? "default" : "secondary"}>{p.status}</Badge>
              <Link href={`/seller/products/${p._id}/edit`} className={buttonVariants({ variant: "outline", className: "h-11" })}>
                Edit
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Seller page: only sellers can see it
export default function SellerProductsPage() {
  return (
    <ProtectedRoute roles={["seller"]}>
      <SellerProductsContent />
    </ProtectedRoute>
  );
}
