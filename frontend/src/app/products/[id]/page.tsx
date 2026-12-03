"use client";
import { Suspense, use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getUser } from "@/lib/auth";
import { OptionGroup, Product } from "@/types";
import { calcPrice, discountPercent, formatPrice } from "@/lib/price";
import Gallery from "@/components/Gallery";
import OptionPicker from "@/components/OptionPicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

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

  return (
    <>
      {/* pb-24 leaves room so the sticky bar does not cover the end of the page */}
      <div className="grid gap-6 pb-24 md:grid-cols-2">
        {/* key={colour} makes the gallery start again at the first picture when the colour changes */}
        <Gallery key={colour} images={images} title={titleFor(product, colourGroup, colour)} />
  
        <div className="space-y-5">
          <h1 className="text-2xl font-bold">{titleFor(product, colourGroup, colour)}</h1>
  
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-3xl font-bold">{formatPrice(price)}</span>
            {product.compareAtPrice > 0 && (
              <span className="text-lg text-gray-500 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
            {percent > 0 && <Badge className="bg-red-600 text-white">{percent}% OFF</Badge>}
          </div>
  
          <OptionPicker groups={product.optionGroups} selected={selected} onChange={handleChange} />
  
          {addon && (
            <div className="flex min-h-11 items-center gap-3">
              <Checkbox id="assembly" className="size-6" checked={assembly} onCheckedChange={(checked) => setAssembly(checked === true)} />
              <Label htmlFor="assembly" className="min-h-11 flex-1 cursor-pointer">
                {addon.name} (+{formatPrice(addon.price)})
              </Label>
            </div>
          )}
  
          <p className="whitespace-pre-line text-sm text-gray-700">{product.description}</p>
        </div>
      </div>

      {/* Sticky bar: always at the bottom of the screen, easy to reach with a thumb */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3">
        <div className="mx-auto flex max-w-6xl items-center gap-3">
          <span className="text-xl font-bold">{formatPrice(price)}</span>
          <Button className="h-11 flex-1" onClick={handleAdd} disabled={adding}>
            {adding ? "Adding..." : "Add to Basket"}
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
