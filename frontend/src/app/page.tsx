"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Filters, Product } from "@/types";
import ProductCard from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

// What the visitor typed or chose in the search box and filters
type SearchValues = {
  q: string;
  category: string;
  colour: string;
  size: string;
  minPrice: string;
  maxPrice: string;
};

const emptySearch: SearchValues = { q: "", category: "", colour: "", size: "", minPrice: "", maxPrice: "" };
const selectClass = "h-11 w-full min-w-0 rounded-md border bg-white px-2 text-sm";

// Ask the backend for the products that match the search and filters
function getProducts(search: SearchValues): Promise<Product[]> {
  const query = new URLSearchParams(search).toString();
  return api<Product[]>(`/products?${query}`);
}

// Home page: search box, filters and the list of approved products.
// It is a client component because it uses state and fetches data in the browser.
export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filters, setFilters] = useState<Filters>({ categories: [], colours: [], sizes: [] });
  const [search, setSearch] = useState<SearchValues>(emptySearch);
  const [loading, setLoading] = useState(true);

  // At start: load all products and the values for the filter dropdowns
  useEffect(() => {
    getProducts(emptySearch)
      .then(setProducts)
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
    api<Filters>("/products/filters").then(setFilters).catch(() => {});
  }, []);

  // Run a search with the given values
  function runSearch(values: SearchValues) {
    setLoading(true);
    getProducts(values)
      .then(setProducts)
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false));
  }

  // The "Search" button
  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    runSearch(search);
  }

  // The "Clear" button
  function handleClear() {
    setSearch(emptySearch);
    runSearch(emptySearch);
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <Input className="h-11" placeholder="Search products..." value={search.q} onChange={(e) => setSearch({ ...search, q: e.target.value })} />
          <Button type="submit" className="h-11">Search</Button>
        </div>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-6">
          <select className={selectClass} value={search.category} onChange={(e) => setSearch({ ...search, category: e.target.value })}>
            <option value="">All categories</option>
            {filters.categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className={selectClass} value={search.colour} onChange={(e) => setSearch({ ...search, colour: e.target.value })}>
            <option value="">All colours</option>
            {filters.colours.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select className={selectClass} value={search.size} onChange={(e) => setSearch({ ...search, size: e.target.value })}>
            <option value="">All sizes</option>
            {filters.sizes.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <Input type="number" min="0" className="h-11" placeholder="Min £" value={search.minPrice} onChange={(e) => setSearch({ ...search, minPrice: e.target.value })} />
          <Input type="number" min="0" className="h-11" placeholder="Max £" value={search.maxPrice} onChange={(e) => setSearch({ ...search, maxPrice: e.target.value })} />
          <Button type="button" variant="outline" className="h-11" onClick={handleClear}>Clear</Button>
        </div>
      </form>

      {loading && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-square w-full" />)}
        </div>
      )}
      {!loading && products.length === 0 && <p>No products found.</p>}
      {!loading && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}
