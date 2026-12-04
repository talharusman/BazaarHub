"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, PackageCheck, ShieldCheck, SlidersHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/price";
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
const selectClass = "h-11 w-full min-w-0 rounded-full border bg-white px-3 text-sm";
const pillButton = "inline-flex h-12 items-center rounded-full px-6 text-sm font-semibold transition";
const eyebrow = "text-xs font-semibold tracking-widest text-[#A8522F] uppercase";
const heading = "font-display text-3xl md:text-4xl";
const trustPoints = [
  { icon: ShieldCheck, text: "Role-based secure accounts" },
  { icon: BadgeCheck, text: "Sellers approved by admin" },
  { icon: SlidersHorizontal, text: "Choose your own options" },
  { icon: PackageCheck, text: "Follow your order status" },
];

// Ask the backend for the products that match the search and filters
function getProducts(search: SearchValues): Promise<Product[]> {
  const query = new URLSearchParams(search).toString();
  return api<Product[]>(`/products?${query}`);
}

// Top banner. The picture and price come from the first product in the database.
function Hero({ product }: { product?: Product }) {
  return (
    <section className="grid items-center gap-10 py-8 md:grid-cols-2 md:py-14">
      <div>
        <p className={eyebrow}>Welcome to BazaarHub</p>
        <h1 className="mt-3 font-display text-4xl leading-tight md:text-6xl">
          Discover unique finds from <em className="text-[#C96F4A]">trusted vendors</em>
        </h1>
        <p className="mt-5 max-w-md text-lg text-[#7C7267]">
          Furniture made your way. Pick the colour, size and extras, and see the price update straight away.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#catalogue" className={`${pillButton} bg-[#C96F4A] text-white hover:bg-[#A8522F]`}>Shop now →</a>
          <a href="#categories" className={`${pillButton} border border-[#23201D] hover:bg-[#23201D] hover:text-white`}>Browse categories</a>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-md">
        <div className="aspect-[4/5] rotate-1 overflow-hidden rounded-2xl border-8 border-white bg-gradient-to-br from-[#F1E9DF] to-[#C96F4A] shadow-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {product?.images[0] && <img src={product.images[0]} alt={product.title} className="h-full w-full object-cover" />}
        </div>
        {product && (
          <div className="absolute right-2 bottom-6 rounded-xl bg-white px-4 py-3 shadow-xl">
            <p className="text-xs text-[#7C7267]">From</p>
            <p className="font-display text-xl">{formatPrice(product.fromPrice ?? product.basePrice)}</p>
          </div>
        )}
      </div>
    </section>
  );
}

// Row of short selling points under the banner
function TrustBar() {
  return (
    <ul className="grid grid-cols-2 gap-3 border-y border-[#E6DACB] py-4 text-xs text-[#7C7267] md:grid-cols-4">
      {trustPoints.map(({ icon: Icon, text }) => (
        <li key={text} className="flex items-center gap-2 md:justify-center">
          <Icon className="size-4 shrink-0 text-[#C96F4A]" />
          {text}
        </li>
      ))}
    </ul>
  );
}

// Dark block at the bottom of the home page
function Footer() {
  return (
    <footer className="rounded-2xl bg-[#23201D] px-6 py-10 text-[#FAF6F1]">
      <p className="font-display text-2xl">Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span></p>
      <p className="mt-3 max-w-sm text-sm text-white/60">
        A multi-vendor marketplace where independent sellers meet customers who care about quality.
      </p>
      <p className="mt-8 border-t border-white/15 pt-4 text-xs text-white/50">BazaarHub demo project. No real payments.</p>
    </footer>
  );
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

  // A category tile: filter by that category
  function pickCategory(category: string) {
    const values = { ...emptySearch, category };
    setSearch(values);
    runSearch(values);
  }

  return (
    <div className="space-y-12">
      <div>
        <Hero product={products[0]} />
        <TrustBar />
      </div>

      <section id="categories" className="scroll-mt-4">
        <p className={eyebrow}>Browse the range</p>
        <h2 className={`${heading} mt-2 mb-5`}>Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {filters.categories.map((c) => (
            <a key={c} href="#catalogue" onClick={() => pickCategory(c)} className="flex min-h-36 items-end rounded-xl bg-gradient-to-br from-[#F1E9DF] to-[#E3D2BE] p-5 font-display text-xl transition hover:-translate-y-1 hover:shadow-lg">
              {c}
            </a>
          ))}
        </div>
      </section>

      <section id="catalogue" className="scroll-mt-4 space-y-4 rounded-2xl bg-[#F1E9DF] p-4 md:p-8">
        <div>
          <p className={eyebrow}>Our products</p>
          <h2 className={`${heading} mt-2`}>Shop the collection</h2>
        </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <Input className="h-11 rounded-full bg-white px-4" placeholder="Search products..." value={search.q} onChange={(e) => setSearch({ ...search, q: e.target.value })} />
          <Button type="submit" className="h-11 rounded-full bg-[#C96F4A] px-6 text-white hover:bg-[#A8522F]">Search</Button>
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
          <Input type="number" min="0" className="h-11 rounded-full bg-white" placeholder="Min £" value={search.minPrice} onChange={(e) => setSearch({ ...search, minPrice: e.target.value })} />
          <Input type="number" min="0" className="h-11 rounded-full bg-white" placeholder="Max £" value={search.maxPrice} onChange={(e) => setSearch({ ...search, maxPrice: e.target.value })} />
          <Button type="button" variant="outline" className="h-11 rounded-full" onClick={handleClear}>Clear</Button>
        </div>
      </form>

      {loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map((n) => <Skeleton key={n} className="aspect-square w-full" />)}
        </div>
      )}
      {!loading && products.length === 0 && <p>No products found.</p>}
      {!loading && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
      </section>

      <Footer />
    </div>
  );
}
