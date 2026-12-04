"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Cart, ShippingAddress } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";

const panelClass = "overflow-hidden rounded-2xl border border-[#E6DACB] bg-white";
const mainButton = "h-12 rounded-full bg-[#C96F4A] px-6 font-semibold text-white hover:bg-[#A8522F]";

// Fake checkout: a simple address form and a "Place order" button. No payment is taken.
function CheckoutContent() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [form, setForm] = useState<ShippingAddress>({ fullName: "", address: "", city: "", postcode: "", phone: "" });
  const [placing, setPlacing] = useState(false);
  const router = useRouter();

  // Load the cart, but keep only the lines ticked on the cart page
  useEffect(() => {
    api<Cart>("/cart")
      .then((data) => {
        const saved = sessionStorage.getItem("checkoutItems");
        const ids: string[] | null = saved ? JSON.parse(saved) : null;
        setCart(ids ? { ...data, items: data.items.filter((item) => ids.includes(item._id)) } : data);
      })
      .catch((error) => toast.error(error.message));
  }, []);

  // Send the address and the chosen lines. The backend makes the orders and removes those lines from the cart.
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPlacing(true);
    try {
      await api("/orders", { method: "POST", body: JSON.stringify({ shippingAddress: form, itemIds: cart?.items.map((item) => item._id) }) });
      sessionStorage.removeItem("checkoutItems");
      toast.success("Order placed");
      router.push("/orders");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not place the order");
    }
    setPlacing(false);
  }

  if (!cart) return <Skeleton className="h-40 w-full" />;
  if (cart.items.length === 0) {
    return (
      <div className={`${panelClass} mt-6 flex flex-col items-center gap-4 px-6 py-16 text-center`}>
        <p className="font-display text-2xl">No products selected</p>
        <Link href="/cart" className={`flex items-center ${mainButton}`}>Back to your basket</Link>
      </div>
    );
  }

  const total = cart.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  // One labelled box of the address form
  function field(key: keyof ShippingAddress, label: string, type = "text") {
    return (
      <div className="space-y-2">
        <Label htmlFor={key}>{label}</Label>
        <Input id={key} type={type} className="h-12 rounded-xl bg-white px-4" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} required={key !== "phone"} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-28 lg:pb-8">
      <nav className="flex items-center gap-2 text-xs text-[#7C7267]">
        <Link href="/cart" className="flex h-11 items-center">← Back to basket</Link>
      </nav>

      <div>
        <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">Step 2 of 3</p>
        <h1 className="mt-2 font-display text-4xl md:text-5xl">Checkout</h1>
        <p className="mt-2 text-sm text-[#7C7267]">This is a demo checkout. No payment is taken.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className={`${panelClass} space-y-4 p-5`}>
          <h2 className="font-display text-xl">Delivery address</h2>
          {field("fullName", "Full name")}
          {field("address", "Address")}
          <div className="grid grid-cols-2 gap-4">
            {field("city", "City")}
            {field("postcode", "Postcode")}
          </div>
          {field("phone", "Phone (optional)", "tel")}
        </section>

        <aside className={`${panelClass} p-5`}>
          <h2 className="font-display text-xl">Order summary</h2>
          <ul className="mt-3 divide-y divide-[#E6DACB]">
            {cart.items.map((item) => (
              <li key={item._id} className="py-3 text-sm">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{item.qty} x {item.product.title}</p>
                  <p className="font-semibold">{formatPrice(item.unitPrice * item.qty)}</p>
                </div>
                <p className="mt-1 text-xs text-[#7C7267]">{describeOptions(item.selectedOptions, item.assembly).join(", ")}</p>
              </li>
            ))}
          </ul>
          <div className="flex items-baseline justify-between border-t border-[#E6DACB] pt-4">
            <span className="font-display text-lg">Total</span>
            <span className="font-display text-3xl">{formatPrice(total)}</span>
          </div>
          <Button type="submit" className={`mt-5 hidden w-full lg:flex ${mainButton}`} disabled={placing}>
            {placing ? "Placing order..." : "Place order"}
          </Button>
        </aside>

        {/* Phone only: the total and the Place order button stay at the bottom of the screen */}
        <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-[#E6DACB] bg-white p-3 lg:hidden">
          <span className="font-display text-xl">{formatPrice(total)}</span>
          <Button type="submit" className={`flex-1 ${mainButton}`} disabled={placing}>
            {placing ? "Placing order..." : "Place order"}
          </Button>
        </div>
      </form>
    </div>
  );
}

// Checkout page: only buyers can see it
export default function CheckoutPage() {
  return (
    <ProtectedRoute roles={["buyer"]}>
      <CheckoutContent />
    </ProtectedRoute>
  );
}
