"use client";
import { useEffect, useState } from "react";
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
  if (cart.items.length === 0) return <p>No products selected. Go back to your basket.</p>;

  const total = cart.items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  return (
    <div className="mx-auto max-w-lg space-y-6 pb-24">
      <h1 className="text-2xl font-bold">Checkout</h1>

      <ul className="space-y-2 rounded-lg border p-3 text-sm">
        {cart.items.map((item) => (
          <li key={item._id}>
            <p className="font-medium">{item.qty} x {item.product.title} - {formatPrice(item.unitPrice * item.qty)}</p>
            <p className="text-xs text-gray-600">{describeOptions(item.selectedOptions, item.assembly).join(", ")}</p>
          </li>
        ))}
        <li className="border-t pt-2 text-base font-bold">Total: {formatPrice(total)}</li>
      </ul>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" className="h-11" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Input id="address" className="h-11" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input id="city" className="h-11" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="postcode">Postcode</Label>
            <Input id="postcode" className="h-11" value={form.postcode} onChange={(e) => setForm({ ...form, postcode: e.target.value })} required />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input id="phone" type="tel" className="h-11" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <p className="text-sm text-gray-500">This is a demo checkout. No payment is taken.</p>
        {/* Sticky bar: the total and the Place order button stay at the bottom of the screen */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-white p-3">
          <div className="mx-auto flex max-w-lg items-center justify-between gap-3">
            <span className="text-lg font-bold">{formatPrice(total)}</span>
            <Button type="submit" className="h-11 flex-1" disabled={placing}>
              {placing ? "Placing order..." : "Place order"}
            </Button>
          </div>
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
