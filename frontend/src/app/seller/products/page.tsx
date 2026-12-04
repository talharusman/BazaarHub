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
import { cn } from "@/lib/utils";

// Colour of the status label
const statusClass = {
  approved: "bg-[#2F6B4F]/10 text-[#2F6B4F]",
  pending: "bg-[#E0A458]/20 text-[#8A5F1E]",
  hidden: "bg-[#F1E9DF] text-[#7C7267]",
};
// Column layout of the table on wide screens
const rowClass = "md:grid md:grid-cols-[56px_minmax(0,1fr)_120px_130px_170px]";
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
          <p className="mt-2 max-w-lg text-sm text-[#7C7267]">Everything you&apos;ve listed on BazaarHub. New products are reviewed by our team before they go live.</p>
        </div>
        <Link href="/seller/products/new" className={cn(buttonVariants(), "h-12 rounded-full bg-[#C96F4A] px-6 font-semibold text-white shadow-lg shadow-[#C96F4A]/25 hover:bg-[#A8522F]")}>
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

        <div className={`hidden gap-4 border-b border-[#E6DACB] bg-[#FAF6F1] px-4 py-3 text-[11px] font-semibold tracking-widest text-[#7C7267] uppercase ${rowClass}`}>
          <span />
          <span>Product</span>
          <span>Base price</span>
          <span>Status</span>
          <span className="text-right">Actions</span>
        </div>

        <ul className="divide-y divide-[#E6DACB]">
          {shown.map((p) => (
            <li key={p._id} className={`flex flex-wrap items-center gap-4 p-4 hover:bg-[#F1E9DF]/50 ${rowClass}`}>
              <div className="size-14 shrink-0 overflow-hidden rounded-lg border border-[#E6DACB] bg-[#F1E9DF]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.images[0] && <img src={p.images[0]} alt="" className="size-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1 basis-48">
                <p className="font-display text-lg leading-snug md:truncate">{p.title}</p>
                <p className="truncate text-xs text-[#7C7267]">{[p.category, `${p.optionGroups.length} option groups`].filter(Boolean).join(" · ")}</p>
              </div>
              <div>
                <p className="font-display text-lg">{formatPrice(p.basePrice)}</p>
                {p.compareAtPrice > 0 && <p className="text-xs text-[#7C7267] line-through">{formatPrice(p.compareAtPrice)}</p>}
              </div>
              <span className={`inline-flex items-center gap-1.5 justify-self-start rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${statusClass[p.status]}`}>
                <span className="size-1.5 rounded-full bg-current" />
                {p.status}
              </span>
              <div className="flex items-center justify-end gap-1">
              <Link href={`/seller/products/${p._id}/edit`} className={cn(buttonVariants({ variant: "outline" }), "h-11 rounded-full border-[#E6DACB] bg-white px-5")}>
                Edit
              </Link>
              <button type="button" className="h-11 rounded-full px-3 text-xs font-semibold text-[#7C7267] hover:text-red-700" onClick={() => toast.info("This feature is not implemented yet")}>
                Remove
              </button>
              </div>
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
