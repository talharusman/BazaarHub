"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Cart, CartItem } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";

// The cart: every line shows all the chosen options. Different combinations are different lines.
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
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the quantity");
    }
  }

  // Remove one line
  async function removeItem(item: CartItem) {
    try {
      setCart(await api<Cart>(`/cart/items/${item._id}`, { method: "DELETE" }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not remove the item");
    }
  }

  // Tick or untick one line
  function toggle(id: string) {
    setSkipped((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  }

  if (!cart) return <Skeleton className="h-40 w-full" />;
  if (cart.items.length === 0) return <p>Your basket is empty.</p>;

  const chosen = cart.items.filter((item) => !skipped.includes(item._id));
  const total = chosen.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  // Remember the ticked lines for the checkout page, then go there
  function goToCheckout() {
    sessionStorage.setItem("checkoutItems", JSON.stringify(chosen.map((item) => item._id)));
    router.push("/checkout");
  }

  return (
    <div className="space-y-4 pb-24">
      <h1 className="text-2xl font-bold">Your basket</h1>

      <ul className="space-y-3">
        {cart.items.map((item) => (
          <li key={item._id} className="flex gap-3 rounded-lg border bg-white p-3">
            {/* The label makes the tap area 44px wide */}
            <label className="flex min-h-11 w-11 shrink-0 cursor-pointer items-center justify-center">
              <Checkbox className="size-6" aria-label={`Select ${item.product.title}`} checked={!skipped.includes(item._id)} onCheckedChange={() => toggle(item._id)} />
            </label>
            {item.product.images[0] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.product.images[0]} alt={item.product.title} className="size-20 shrink-0 rounded-md object-cover" />
            ) : (
              <div className="size-20 shrink-0 rounded-md bg-gray-100" />
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <p className="font-medium">{item.product.title}</p>
              <ul className="text-xs text-gray-600">
                {describeOptions(item.selectedOptions, item.assembly).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <p className="text-sm">{formatPrice(item.unitPrice)} each</p>

              <div className="flex flex-wrap items-center gap-2">
                <Button variant="outline" className="size-11" aria-label="Less" onClick={() => changeQty(item, item.qty - 1)}>-</Button>
                <span className="w-8 text-center">{item.qty}</span>
                <Button variant="outline" className="size-11" aria-label="More" onClick={() => changeQty(item, item.qty + 1)}>+</Button>
                <Button variant="outline" className="h-11" onClick={() => removeItem(item)}>Remove</Button>
                <span className="ml-auto font-bold">{formatPrice(item.unitPrice * item.qty)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>

      {/* Sticky bar: the total and the Checkout button stay at the bottom of the screen */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <span className="text-lg font-bold">Total ({chosen.length} selected): {formatPrice(total)}</span>
          <Button className="h-11 px-8" onClick={goToCheckout} disabled={chosen.length === 0}>
            Checkout
          </Button>
        </div>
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
