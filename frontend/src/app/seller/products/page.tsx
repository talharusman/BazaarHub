"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Product } from "@/types";
import ProtectedRoute from "@/components/ProtectedRoute";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatPrice } from "@/lib/price";

// Colour of the status label
const statusClass = {
  approved: "bg-[#2F6B4F]/10 text-[#2F6B4F]",
  pending: "bg-[#E0A458]/20 text-[#8A5F1E]",
  hidden: "bg-[#F1E9DF] text-[#7C7267]",
};
const statusChips = ["all", "approved", "pending", "hidden"];

// The list of my products, with a button to add a new one
function SellerProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    api<Product[]>("/products/mine")
      .then(setProducts)
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }, []);

  // The products that match the search box and the chosen status (filtered in the browser)
  const shown = products.filter(
    (p) => (status === "all" || p.status === status) && p.title.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 py-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">Catalogue</p>
          <h1 className="mt-2 font-display text-4xl">My products</h1>
          <p className="mt-2 text-sm text-[#7C7267]">New products are checked by an admin before they go live.</p>
        </div>
        <Link href="/seller/products/new" className={buttonVariants({ className: "h-12 rounded-full bg-[#C96F4A] px-6 text-white hover:bg-[#A8522F]" })}>
          + Add product
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#E6DACB] bg-white">
        <div className="flex flex-wrap items-center gap-3 border-b border-[#E6DACB] p-4">
          <Input className="h-11 w-full rounded-full bg-[#FAF6F1] px-4 sm:w-72" placeholder="Search your products..." value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {statusChips.map((chip) => (
              <button key={chip} type="button" aria-pressed={status === chip} onClick={() => setStatus(chip)} className={`h-11 rounded-full px-4 text-xs font-medium capitalize ${status === chip ? "bg-[#23201D] text-white" : "bg-[#F1E9DF] text-[#7C7267]"}`}>
                {chip}
              </button>
            ))}
          </div>
          <span className="ml-auto text-xs text-[#7C7267]">{shown.length} products</span>
        </div>

        {loading && <p className="p-6">Loading...</p>}
        {!loading && shown.length === 0 && <p className="p-10 text-center text-[#7C7267]">No products to show.</p>}

        <ul className="divide-y divide-[#E6DACB]">
          {shown.map((p) => (
            <li key={p._id} className="flex flex-wrap items-center gap-4 p-4 hover:bg-[#F1E9DF]/50">
              <div className="size-14 shrink-0 overflow-hidden rounded-lg border border-[#E6DACB] bg-[#F1E9DF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.images[0] && <img src={p.images[0]} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-lg">{p.title}</p>
                <p className="truncate text-xs text-[#7C7267]">{p.category} · {p.optionGroups.length} option groups</p>
              </div>
              <div>
                <p className="font-display text-lg">{formatPrice(p.basePrice)}</p>
                {p.compareAtPrice > 0 && <p className="text-xs text-[#7C7267] line-through">{formatPrice(p.compareAtPrice)}</p>}
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${statusClass[p.status]}`}>{p.status}</span>
              <Link href={`/seller/products/${p._id}/edit`} className={buttonVariants({ variant: "outline", className: "h-11 rounded-full px-5" })}>
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </div>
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
