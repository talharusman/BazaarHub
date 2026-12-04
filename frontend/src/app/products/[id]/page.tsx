"use client";
import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, RotateCcw, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { OptionGroup, Product } from "@/types";
import { calcPrice, discountPercent, formatPrice } from "@/lib/price";
import Gallery from "@/components/Gallery";
import OptionPicker from "@/components/OptionPicker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

// Things shown in the design that the app does not have yet
const comingSoon = [
  { icon: Truck, title: "Delivery" },
  { icon: RotateCcw, title: "Returns" },
  { icon: ShieldCheck, title: "Buyer Protection" },
];

// Message for buttons whose feature does not exist yet
function notReady() {
  toast.info("This feature is not implemented yet");
}

// Start with the first value of every option group selected
function firstChoices(product: Product): Record<string, string> {
  const chosen: Record<string, string> = {};
  for (const group of product.optionGroups) {
    if (group.values.length > 0) chosen[group.name] = group.values[0].label;
  }
  return chosen;
}

// The title changes with the colour: "Prague Divan Bed - Cream Naples" becomes "Prague Divan Bed - Grey Naples"
function titleFor(product: Product, colourGroup: OptionGroup | undefined, colour: string | undefined): string {
  if (!colourGroup || !colour) return product.title;
  for (const value of colourGroup.values) {
    if (product.title.endsWith(value.label)) {
      return product.title.slice(0, product.title.length - value.label.length) + colour;
    }
  }
  return `${product.title} - ${colour}`;
}

// Shows one product with its options and the live price
function ProductDetail({ id }: { id: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [assembly, setAssembly] = useState(false);
  const [error, setError] = useState("");
  const [adding, setAdding] = useState(false);
  const router = useRouter();

  // Load the product, then select the first value of each group
  useEffect(() => {
    api<Product>(`/products/${id}`)
      .then((p) => {
        setProduct(p);
        setSelected(firstChoices(p));
      })
      .catch(() => setError("Product not found"));
  }, [id]);

  // Save the new choice of one group. The price is recalculated on every render.
  function handleChange(groupName: string, label: string) {
    setSelected({ ...selected, [groupName]: label });
  }

  // Add the chosen combination to the cart. We send only the choices: the server calculates the price.
  async function handleAdd() {
    const user = getUser();
    if (!user) {
      toast.error("Please log in to buy");
      router.push("/login");
      return;
    }
    if (user.role !== "buyer") {
      toast.error("Only buyers can add to the basket");
      return;
    }
    setAdding(true);
    try {
      await api("/cart/items", {
        method: "POST",
        body: JSON.stringify({ productId: product?._id, selectedOptions: selected, assembly }),
      });
      window.dispatchEvent(new Event("cart-changed")); // updates the number in the Navbar
      toast.success("Added to basket", { action: { label: "View basket", onClick: () => router.push("/cart") } });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not add to the basket");
    }
    setAdding(false);
  }

  if (error) return <p className="text-red-600">{error}</p>;
  if (!product) return <Skeleton className="aspect-square w-full max-w-md" />;

  const colourGroup = product.optionGroups.find((g) => g.type === "swatch");
  const colour = colourGroup ? selected[colourGroup.name] : undefined;
  const colourValue = colourGroup?.values.find((v) => v.label === colour);
  // The colour's own picture (if the seller added one) is shown first
  const images = colourValue?.imageUrl ? [colourValue.imageUrl, ...product.images] : product.images;

  const price = calcPrice(product, selected, assembly);
  const percent = discountPercent(product.basePrice, product.compareAtPrice);
  const addon = product.addons[0];

  const title = titleFor(product, colourGroup, colour);
  // One line per chosen option, with its extra price, for the price summary box
  const extras = product.optionGroups.map((group) => ({
    name: `${group.name}: ${selected[group.name]}`,
    price: group.values.find((v) => v.label === selected[group.name])?.priceDelta ?? 0,
  }));
  if (assembly && addon) extras.push({ name: addon.name, price: addon.price });
  const addLabel = adding ? "Adding..." : "Add to Basket";
  const mainButton = "h-13 rounded-full bg-[#C96F4A] text-base font-semibold text-white hover:bg-[#A8522F]";

  return (
    <>
      {/* pb-28 leaves room so the sticky bar does not cover the end of the page */}
      <div className="space-y-8 pb-28">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#7C7267]">
          <Link href="/" className="flex h-11 min-w-11 items-center">Home</Link>
          <span>›</span>
          <span>{product.category}</span>
          <span>›</span>
          <span className="font-medium text-[#23201D]">{product.title}</span>
        </nav>

        <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_1fr] lg:gap-14">
          <div className="min-w-0 lg:sticky lg:top-4">
            {/* key={colour} makes the gallery start again at the first picture when the colour changes */}
            <Gallery key={colour} images={images} title={title} percent={percent} />
          </div>

          <div className="min-w-0 space-y-6">
            <div className="border-b border-[#E6DACB] pb-4">
              <h1 className="font-display text-3xl leading-tight md:text-4xl">{title}</h1>
              <button type="button" onClick={notReady} className="mt-2 flex h-11 items-center gap-2 text-sm text-[#7C7267]">
                <span className="tracking-widest text-[#E0A458]">☆☆☆☆☆</span>
                <span className="underline">Reviews</span>
              </button>
            </div>

            <div>
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="font-display text-4xl">{formatPrice(price)}</span>
                {product.compareAtPrice > 0 && <span className="text-lg text-[#7C7267] line-through">{formatPrice(product.compareAtPrice)}</span>}
                {percent > 0 && <span className="rounded-full bg-[#C96F4A] px-3 py-1 text-xs font-bold tracking-widest text-white">{percent}% OFF</span>}
              </div>
              <p className="mt-2 text-xs text-[#7C7267]">Price updates with every choice</p>
            </div>

            <OptionPicker groups={product.optionGroups} selected={selected} onChange={handleChange} />

            {addon && (
              <div className="space-y-3">
                <p className="text-xs font-semibold tracking-widest text-[#7C7267] uppercase">Add-on</p>
                <Label htmlFor="assembly" className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${assembly ? "border-[#C96F4A] bg-[#C96F4A]/5" : "border-[#E6DACB] bg-white"}`}>
                  <Checkbox id="assembly" className="size-6" checked={assembly} onCheckedChange={(checked) => setAssembly(checked === true)} />
                  <span className="flex-1 text-sm font-semibold">{addon.name}</span>
                  <span className="font-display text-lg">+{formatPrice(addon.price)}</span>
                </Label>
              </div>
            )}

            <div className="rounded-xl bg-[#F1E9DF] p-5 text-sm">
              <div className="flex justify-between py-1">
                <span className="text-[#7C7267]">Base price</span>
                <span className="font-semibold">{formatPrice(product.basePrice)}</span>
              </div>
              {extras.map((extra) => (
                <div key={extra.name} className="flex justify-between gap-3 py-1">
                  <span className="text-[#7C7267]">{extra.name}</span>
                  <span className="font-semibold text-[#A8522F]">+{formatPrice(extra.price)}</span>
                </div>
              ))}
              <div className="mt-3 flex items-baseline justify-between border-t border-[#E6DACB] pt-3">
                <span className="text-xs tracking-widest text-[#7C7267] uppercase">Your price</span>
                <span className="font-display text-2xl">{formatPrice(price)}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button className={`flex-1 ${mainButton}`} onClick={handleAdd} disabled={adding}>
                <ShoppingBag className="size-4" /> {addLabel}
              </Button>
              <button type="button" onClick={notReady} aria-label="Save to wishlist" className="flex size-13 items-center justify-center rounded-full border border-[#E6DACB] bg-white">
                <Heart className="size-5" />
              </button>
            </div>

            <div className="divide-y divide-[#E6DACB] rounded-xl border border-[#E6DACB] bg-white">
              {comingSoon.map(({ icon: Icon, title: name }) => (
                <button key={name} type="button" onClick={notReady} className="flex w-full items-center gap-3 p-4 text-left text-sm font-semibold">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-[#F1E9DF] text-[#A8522F]">
                    <Icon className="size-4" />
                  </span>
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>

        <section className="rounded-2xl bg-[#F1E9DF] p-6 md:p-10">
          <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">Description</p>
          <h2 className="mt-2 font-display text-2xl md:text-3xl">About this product</h2>
          <p className="mt-4 max-w-2xl whitespace-pre-line text-[#7C7267]">{product.description}</p>
        </section>
      </div>

      {/* Sticky bar: always at the bottom of the screen, easy to reach with a thumb */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E6DACB] bg-[#FAF6F1]/95 p-3 shadow-[0_-8px_30px_rgba(35,32,29,.08)]">
        <div className="mx-auto flex max-w-6xl items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {images[0] && <img src={images[0]} alt="" className="hidden size-13 rounded-lg object-cover sm:block" />}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display">{title}</p>
            <p className="truncate text-xs text-[#7C7267]">{Object.values(selected).join(" · ")}{assembly ? " · Assembly" : ""}</p>
          </div>
          <span className="font-display text-xl">{formatPrice(price)}</span>
          <Button className={`px-6 ${mainButton}`} onClick={handleAdd} disabled={adding}>
            {addLabel}
          </Button>
        </div>
      </div>
    </>
  );
}

// Product page. Suspense shows a placeholder while Next.js reads the id from the address.
export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="aspect-square w-full max-w-md" />}>
      <ProductId params={params} />
    </Suspense>
  );
}

// Reads the id from params (a Promise in this Next.js version) and shows the product
function ProductId({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ProductDetail id={id} />;
}
