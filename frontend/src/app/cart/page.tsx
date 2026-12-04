"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Heart, ShieldCheck, ShoppingBag, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { Cart, CartItem } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

const panelClass = "overflow-hidden rounded-2xl border border-[#E6DACB] bg-white";
const mainButton = "h-12 rounded-full bg-[#C96F4A] px-6 font-semibold text-white hover:bg-[#A8522F]";
const linkButton = "flex h-11 items-center gap-1.5 text-xs font-medium text-[#7C7267] hover:text-[#23201D]";
// Things shown in the design that the app does not have yet
const extras = ["Delivery note", "Saved for later", "Promo or gift code", "You might also like", "Buyer protection", "Secure payment", "Returns"];

// Message for buttons whose feature does not exist yet
function notReady() {
  toast.info("This feature is not implemented yet");
}

type LineProps = {
  item: CartItem;
  selected: boolean;
  onToggle: () => void;
  onQty: (qty: number) => void;
  onRemove: () => void;
};

// One product in the basket, with all its chosen options
function CartLine({ item, selected, onToggle, onQty, onRemove }: LineProps) {
  return (
    <li className="flex flex-wrap gap-3 p-4 sm:flex-nowrap sm:gap-5 sm:p-5">
      <label className="flex w-11 shrink-0 cursor-pointer items-center justify-center">
        <Checkbox className="size-6" aria-label={`Select ${item.product.title}`} checked={selected} onCheckedChange={onToggle} />
      </label>
      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E6DACB] bg-[#F1E9DF]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {item.product.images[0] && <img src={item.product.images[0]} alt={item.product.title} className="size-full object-cover" />}
      </div>

      <div className="min-w-0 flex-1 basis-40">
        <Link href={`/products/${item.product._id}`} className="font-display text-lg leading-snug hover:text-[#A8522F]">
          {item.product.title}
        </Link>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {describeOptions(item.selectedOptions, item.assembly).map((line) => (
            <li key={line} className="rounded-full border border-[#E6DACB] bg-[#FAF6F1] px-3 py-1 text-xs">{line}</li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center gap-4">
          <div className="flex items-center rounded-full border border-[#E6DACB]">
            <button type="button" className="size-11 disabled:opacity-30" aria-label="Less" disabled={item.qty <= 1} onClick={() => onQty(item.qty - 1)}>−</button>
            <span className="w-8 text-center text-sm font-semibold">{item.qty}</span>
            <button type="button" className="size-11" aria-label="More" onClick={() => onQty(item.qty + 1)}>+</button>
          </div>
          <button type="button" className={linkButton} onClick={notReady}><Heart className="size-4" /> Save for later</button>
          <button type="button" className={linkButton} onClick={onRemove}><Trash2 className="size-4" /> Remove</button>
        </div>
      </div>

      <div className="ml-auto text-right">
        <p className="font-display text-xl">{formatPrice(item.unitPrice * item.qty)}</p>
        <p className="text-xs text-[#7C7267]">{formatPrice(item.unitPrice)} each</p>
      </div>
    </li>
  );
}

// The cart: every line shows all the chosen options. The buyer ticks which lines to check out.
function CartContent() {
  const [cart, setCart] = useState<Cart | null>(null);
  // Lines the buyer has unticked. Everything else is selected, also newly added lines.
  const [skipped, setSkipped] = useState<string[]>([]);
  const router = useRouter();

  useEffect(() => {
    api<Cart>("/cart")
      .then(setCart)
      .catch((error) => toast.error(error.message));
  }, []);

  // Change the quantity of one line (the backend sends back the whole cart)
  async function changeQty(item: CartItem, qty: number) {
    if (qty < 1 || qty > 99) return;
    try {
      setCart(await api<Cart>(`/cart/items/${item._id}`, { method: "PUT", body: JSON.stringify({ qty }) }));
      window.dispatchEvent(new Event("cart-changed"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the quantity");
    }
  }

  // Remove one line
  async function removeItem(item: CartItem) {
    try {
      setCart(await api<Cart>(`/cart/items/${item._id}`, { method: "DELETE" }));
      window.dispatchEvent(new Event("cart-changed"));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove the item");
    }
  }

  // Tick or untick one line
  function toggle(id: string) {
    setSkipped((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  }

  if (!cart) return <Skeleton className="h-40 w-full" />;
  if (cart.items.length === 0) {
    return (
      <div className={`${panelClass} mt-6 flex flex-col items-center gap-4 px-6 py-16 text-center`}>
        <ShoppingBag className="size-12 text-[#A8522F]" />
        <h1 className="font-display text-2xl">Your basket is empty</h1>
        <Button className={mainButton} onClick={() => router.push("/")}>Start shopping</Button>
      </div>
    );
  }

  const chosen = cart.items.filter((item) => !skipped.includes(item._id));
  const total = chosen.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const count = chosen.reduce((sum, item) => sum + item.qty, 0);

  // Remember the ticked lines for the checkout page, then go there
  function goToCheckout() {
    sessionStorage.setItem("checkoutItems", JSON.stringify(chosen.map((item) => item._id)));
    router.push("/checkout");
  }

  return (
    <div className="space-y-6 pb-28 lg:pb-8">
      <nav className="flex items-center gap-2 text-xs text-[#7C7267]">
        <Link href="/" className="flex h-11 min-w-11 items-center">Home</Link>
        <span>/</span>
        <span className="font-medium text-[#23201D]">Your basket</span>
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">Step 1 of 3</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">Your basket</h1>
          <p className="mt-2 text-sm text-[#7C7267]">Tick the products you want to check out.</p>
        </div>
        <ol className="hidden gap-2 text-xs font-medium sm:flex">
          {["Basket", "Delivery", "Payment"].map((step, i) => (
            <li key={step} className={`rounded-full border px-4 py-2 ${i === 0 ? "border-[#23201D] bg-[#23201D] text-white" : "border-[#E6DACB] bg-white text-[#7C7267]"}`}>
              {i + 1} {step}
            </li>
          ))}
        </ol>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className={panelClass}>
          <div className="flex items-center justify-between border-b border-[#E6DACB] px-5 py-3">
            <h2 className="font-display text-xl">Items in your basket</h2>
            <button type="button" className={linkButton} onClick={notReady}>Empty basket</button>
          </div>
          <ul className="divide-y divide-[#E6DACB]">
            {cart.items.map((item) => (
              <CartLine
                key={item._id}
                item={item}
                selected={!skipped.includes(item._id)}
                onToggle={() => toggle(item._id)}
                onQty={(qty) => changeQty(item, qty)}
                onRemove={() => removeItem(item)}
              />
            ))}
          </ul>
        </section>

        <aside className={`${panelClass} p-5 lg:sticky lg:top-4`}>
          <h2 className="font-display text-xl">Order summary</h2>
          <p className="text-xs text-[#7C7267]">Prices in GBP</p>
          <div className="mt-4 flex justify-between text-sm">
            <span className="text-[#7C7267]">Subtotal ({count} items)</span>
            <span className="font-semibold">{formatPrice(total)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span className="text-[#7C7267]">Delivery</span>
            <span>—</span>
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-[#E6DACB] pt-4">
            <span className="font-display text-lg">Total</span>
            <span className="font-display text-3xl">{formatPrice(total)}</span>
          </div>
          <Button className={`mt-5 w-full ${mainButton}`} onClick={goToCheckout} disabled={chosen.length === 0}>
            Proceed to checkout →
          </Button>
          <Link href="/" className="mt-2 flex h-11 items-center justify-center text-sm text-[#7C7267]">← Continue shopping</Link>
        </aside>
      </div>

      <section className={`${panelClass} p-5`}>
        <h2 className="flex items-center gap-2 font-display text-lg"><ShieldCheck className="size-5 text-[#A8522F]" /> More</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {extras.map((name) => (
            <Button key={name} variant="outline" className="h-11 rounded-full" onClick={notReady}>{name}</Button>
          ))}
        </div>
      </section>

      {/* Phone only: the total and Checkout button stay at the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-[#E6DACB] bg-white p-3 lg:hidden">
        <div>
          <p className="text-[10px] tracking-widest text-[#7C7267] uppercase">Total</p>
          <p className="font-display text-xl">{formatPrice(total)}</p>
        </div>
        <Button className={`flex-1 ${mainButton}`} onClick={goToCheckout} disabled={chosen.length === 0}>Checkout →</Button>
      </div>
    </div>
  );
}

// Cart page: only buyers can see it
export default function CartPage() {
  return (
    <ProtectedRoute roles={["buyer"]}>
      <CartContent />
    </ProtectedRoute>
  );
}
