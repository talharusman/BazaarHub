"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Check, Package } from "lucide-react";
import { api } from "@/lib/api";
import { Order, OrderItem, OrderStatus } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const panelClass = "overflow-hidden rounded-2xl border border-[#E6DACB] bg-white";
const steps: OrderStatus[] = ["New", "Confirmed", "Shipped", "Delivered"];
// Things a shop normally has that the app does not have yet
const extras = ["Track delivery", "Download invoice", "Return an item", "Contact seller"];

// Message for buttons whose feature does not exist yet
function notReady() {
  toast.info("This feature is not implemented yet");
}

// The four status steps, filled up to where the order is now
function StatusSteps({ status }: { status: OrderStatus }) {
  const current = steps.indexOf(status);
  return (
    <ol className="grid grid-cols-4 gap-2 border-b border-[#E6DACB] px-4 py-4 sm:px-5">
      {steps.map((step, i) => (
        <li key={step} aria-current={i === current ? "step" : undefined}>
          <div className={`h-1.5 rounded-full ${i <= current ? "bg-[#C96F4A]" : "bg-[#F1E9DF]"}`} />
          <p className={`mt-2 flex items-center gap-1 text-xs ${i <= current ? "font-semibold" : "text-[#7C7267]"}`}>
            {i <= current && <Check className="size-3 shrink-0 text-[#A8522F]" />}
            {step}
          </p>
        </li>
      ))}
    </ol>
  );
}

// One product of an order, with its photo and all the chosen options
function OrderLine({ item }: { item: OrderItem }) {
  const product = typeof item.product === "object" ? item.product : null;
  const image = product?.images[0];

  return (
    <li className="flex flex-wrap gap-3 p-4 sm:flex-nowrap sm:gap-5 sm:p-5">
      <div className="h-28 w-24 shrink-0 overflow-hidden rounded-xl border border-[#E6DACB] bg-[#F1E9DF]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image} alt={item.title} className="size-full object-cover" />}
      </div>

      <div className="min-w-0 flex-1 basis-40">
        {product ? (
          <Link href={`/products/${product._id}`} className="font-display text-lg leading-snug hover:text-[#A8522F]">
            {item.title}
          </Link>
        ) : (
          <p className="font-display text-lg leading-snug">{item.title}</p>
        )}
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {describeOptions(item.selectedOptions, item.assembly).map((line) => (
            <li key={line} className="rounded-full border border-[#E6DACB] bg-[#FAF6F1] px-3 py-1 text-xs">{line}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-[#7C7267]">Quantity: {item.qty}</p>
      </div>

      <div className="ml-auto text-right">
        <p className="font-display text-xl">{formatPrice(item.unitPrice * item.qty)}</p>
        <p className="text-xs text-[#7C7267]">{formatPrice(item.unitPrice)} each</p>
      </div>
    </li>
  );
}

// One order: header, status steps, products, delivery address and total
function OrderCard({ order }: { order: Order }) {
  const address = order.shippingAddress;
  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DACB] px-4 py-3 sm:px-5">
        <div>
          <h2 className="font-display text-xl">Order #{order._id.slice(-6).toUpperCase()}</h2>
          <p className="text-xs text-[#7C7267]">Placed {new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <span className="rounded-full bg-[#23201D] px-4 py-1.5 text-xs font-semibold text-white">{order.status}</span>
      </div>

      <StatusSteps status={order.status} />

      <ul className="divide-y divide-[#E6DACB]">
        {order.items.map((item, index) => (
          <OrderLine key={index} item={item} />
        ))}
      </ul>

      <div className="flex flex-wrap items-end justify-between gap-4 border-t border-[#E6DACB] bg-[#FAF6F1] px-4 py-4 sm:px-5">
        {address && (
          <p className="text-xs text-[#7C7267]">
            <span className="font-semibold text-[#23201D]">Deliver to</span><br />
            {address.fullName}, {address.address}, {address.city}, {address.postcode}
          </p>
        )}
        <p className="ml-auto flex items-baseline gap-3">
          <span className="font-display text-lg">Total</span>
          <span className="font-display text-3xl">{formatPrice(order.total)}</span>
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-[#E6DACB] px-4 py-3 sm:px-5">
        {extras.map((name) => (
          <Button key={name} variant="outline" className="h-11 rounded-full" onClick={notReady}>{name}</Button>
        ))}
      </div>
    </section>
  );
}

// The buyer's own orders, newest first
function OrdersContent() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api<Order[]>("/orders/mine")
      .then(setOrders)
      .catch((error) => toast.error(error.message));
  }, []);

  if (!orders) return <Skeleton className="h-40 w-full" />;

  return (
    <div className="space-y-6 pb-8">
      <nav className="flex items-center gap-2 text-xs text-[#7C7267]">
        <Link href="/" className="flex h-11 min-w-11 items-center">Home</Link>
        <span>/</span>
        <span className="font-medium text-[#23201D]">My orders</span>
      </nav>

      <div>
        <h1 className="font-display text-4xl md:text-5xl">My orders</h1>
        <p className="mt-2 text-sm text-[#7C7267]">Follow the status of everything you have ordered.</p>
      </div>

      {orders.length === 0 && (
        <div className={`${panelClass} flex flex-col items-center gap-4 px-6 py-16 text-center`}>
          <Package className="size-12 text-[#A8522F]" />
          <p className="font-display text-2xl">You have no orders yet</p>
          <Link href="/" className="flex h-12 items-center rounded-full bg-[#C96F4A] px-6 font-semibold text-white hover:bg-[#A8522F]">Start shopping</Link>
        </div>
      )}

      {orders.map((order) => (
        <OrderCard key={order._id} order={order} />
      ))}
    </div>
  );
}

// Buyer orders page: only buyers can see it
export default function OrdersPage() {
  return (
    <ProtectedRoute roles={["buyer"]}>
      <OrdersContent />
    </ProtectedRoute>
  );
}
