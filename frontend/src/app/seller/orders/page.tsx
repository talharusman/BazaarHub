"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Order, OrderItem, OrderStatus } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

const statuses: OrderStatus[] = ["New", "Confirmed", "Shipped", "Delivered"];
// Colour of each status label
const statusClass = {
  New: "bg-[#C96F4A]/15 text-[#A8522F]",
  Confirmed: "bg-[#E0A458]/20 text-[#8A5F1E]",
  Shipped: "bg-[#23201D]/10 text-[#23201D]",
  Delivered: "bg-[#2F6B4F]/10 text-[#2F6B4F]",
};
const panelClass = "overflow-hidden rounded-xl border border-[#E6DACB] bg-white";
// Things a seller portal normally has that the app does not have yet
const extras = ["Print packing slip", "Message buyer", "Add tracking number"];

// Message for buttons whose feature does not exist yet
function notReady() {
  toast.info("This feature is not implemented yet");
}

// One product of an order, with its photo and all the chosen options
function OrderLine({ item }: { item: OrderItem }) {
  const image = typeof item.product === "object" ? item.product?.images[0] : undefined;

  return (
    <li className="flex flex-wrap gap-4 p-4 sm:flex-nowrap">
      <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-[#E6DACB] bg-[#F1E9DF]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {image && <img src={image} alt={item.title} className="size-full object-cover" />}
      </div>
      <div className="min-w-0 flex-1 basis-40">
        <p className="font-display text-lg leading-snug">{item.title}</p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {describeOptions(item.selectedOptions, item.assembly).map((line) => (
            <li key={line} className="rounded-full border border-[#E6DACB] bg-[#FAF6F1] px-3 py-1 text-xs">{line}</li>
          ))}
        </ul>
      </div>
      <div className="ml-auto text-right">
        <p className="font-display text-lg">{formatPrice(item.unitPrice * item.qty)}</p>
        <p className="text-xs text-[#7C7267]">{item.qty} x {formatPrice(item.unitPrice)}</p>
      </div>
    </li>
  );
}

type CardProps = {
  order: Order;
  onStatus: (status: OrderStatus) => void;
};

// One incoming order: header with status, products on the left, delivery and status on the right
function OrderCard({ order, onStatus }: CardProps) {
  const address = order.shippingAddress;

  return (
    <li className={panelClass}>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DACB] bg-[#FAF6F1] px-4 py-3">
        <div>
          <h2 className="font-display text-xl">Order #{order._id.slice(-6).toUpperCase()}</h2>
          <p className="text-xs text-[#7C7267]">Placed {new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</p>
        </div>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${statusClass[order.status]}`}>
          <span className="size-1.5 rounded-full bg-current" />
          {order.status}
        </span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1fr)_260px]">
        <ul className="divide-y divide-[#E6DACB]">
          {order.items.map((item, index) => (
            <OrderLine key={index} item={item} />
          ))}
        </ul>

        <div className="space-y-4 border-t border-[#E6DACB] p-4 md:border-t-0 md:border-l">
          {address && (
            <div className="text-sm">
              <p className="text-[11px] font-semibold tracking-widest text-[#7C7267] uppercase">Send to</p>
              <p className="mt-1 font-semibold">{address.fullName}</p>
              <p className="text-[#7C7267]">{address.address}, {address.city}, {address.postcode}</p>
              {address.phone && <p className="text-[#7C7267]">Phone: {address.phone}</p>}
            </div>
          )}
          <label className="block">
            <span className="text-[11px] font-semibold tracking-widest text-[#7C7267] uppercase">Change status</span>
            <select
              className="mt-1 h-11 w-full rounded-full border border-[#E6DACB] bg-white px-4 text-sm"
              value={order.status}
              onChange={(e) => onStatus(e.target.value as OrderStatus)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <p className="flex items-baseline justify-between border-t border-[#E6DACB] pt-3">
            <span className="font-display text-lg">Total</span>
            <span className="font-display text-2xl">{formatPrice(order.total)}</span>
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t border-[#E6DACB] px-4 py-3">
        {extras.map((name) => (
          <Button key={name} variant="outline" className="h-11 rounded-full border-[#E6DACB] bg-white" onClick={notReady}>{name}</Button>
        ))}
      </div>
    </li>
  );
}

// The seller's incoming orders, with search, status filter and a dropdown to change the status
function SellerOrdersContent() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<OrderStatus | "All">("All");

  useEffect(() => {
    api<Order[]>("/orders/seller")
      .then(setOrders)
      .catch((error) => toast.error(error.message));
  }, []);

  // Save the new status in the backend, then update this order in the list
  async function changeStatus(order: Order, status: OrderStatus) {
    try {
      await api<Order>(`/orders/${order._id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
      // Only the status changes, so the product photos we already have stay on screen
      setOrders((old) => (old ? old.map((o) => (o._id === order._id ? { ...o, status } : o)) : old));
      toast.success(`Status changed to ${status}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the status");
    }
  }

  if (!orders) return <Skeleton className="h-40 w-full" />;

  // Search by buyer name, product title or order number (filtered in the browser)
  const shown = orders.filter((order) => {
    const text = [order._id.slice(-6), order.shippingAddress?.fullName, ...order.items.map((i) => i.title)].join(" ");
    return (filter === "All" || order.status === filter) && text.toLowerCase().includes(query.toLowerCase());
  });
  const chips: (OrderStatus | "All")[] = ["All", ...statuses];

  return (
    <div className="space-y-6 py-4">
      <div>
        <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">Sales</p>
        <h1 className="mt-2 font-display text-4xl">Incoming orders</h1>
        <p className="mt-2 max-w-lg text-sm text-[#7C7267]">See what buyers ordered and keep the status up to date.</p>
      </div>

      <div className={`${panelClass} flex flex-wrap items-center gap-3 p-4`}>
        <Input className="h-11 w-full rounded-full bg-[#FAF6F1] px-4 sm:w-72" placeholder="Search buyer, product or order..." value={query} onChange={(e) => setQuery(e.target.value)} />
        <div className="flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button key={chip} type="button" aria-pressed={filter === chip} onClick={() => setFilter(chip)} className={`h-11 rounded-full px-4 text-xs font-medium ${filter === chip ? "bg-[#23201D] text-white" : "bg-[#F1E9DF] text-[#7C7267]"}`}>
              {chip} ({chip === "All" ? orders.length : orders.filter((o) => o.status === chip).length})
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <p className={`${panelClass} p-10 text-center text-[#7C7267]`}>No orders to show.</p>}

      <ul className="space-y-4">
        {shown.map((order) => (
          <OrderCard key={order._id} order={order} onStatus={(status) => changeStatus(order, status)} />
        ))}
      </ul>
    </div>
  );
}

// Seller orders page: only sellers can see it
export default function SellerOrdersPage() {
  return (
    <ProtectedRoute roles={["seller"]}>
      <SellerOrdersContent />
    </ProtectedRoute>
  );
}
