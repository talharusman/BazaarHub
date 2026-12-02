"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Order, OrderStatus } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Skeleton } from "@/components/ui/skeleton";

const statuses: OrderStatus[] = ["New", "Confirmed", "Shipped", "Delivered"];

// The seller's incoming orders, with a dropdown to change the status
function SellerOrdersContent() {
  const [orders, setOrders] = useState<Order[] | null>(null);

  useEffect(() => {
    api<Order[]>("/orders/seller")
      .then(setOrders)
      .catch((error) => toast.error(error.message));
  }, []);

  // Save the new status in the backend, then update this order in the list
  async function changeStatus(order: Order, status: OrderStatus) {
    try {
      const updated = await api<Order>(`/orders/${order._id}/status`, { method: "PUT", body: JSON.stringify({ status }) });
      setOrders((old) => (old ? old.map((o) => (o._id === updated._id ? updated : o)) : old));
      toast.success(`Status changed to ${status}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the status");
    }
  }

  if (!orders) return <Skeleton className="h-40 w-full" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Incoming orders</h1>
      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <div key={order._id} className="space-y-3 rounded-lg border p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString()}</span>
            <select
              className="h-11 rounded-md border bg-white px-2 text-sm"
              aria-label="Order status"
              value={order.status}
              onChange={(e) => changeStatus(order, e.target.value as OrderStatus)}
            >
              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          <ul className="space-y-2 text-sm">
            {order.items.map((item, index) => (
              <li key={index}>
                <p className="font-medium">{item.qty} x {item.title} - {formatPrice(item.unitPrice * item.qty)}</p>
                <p className="text-xs text-gray-600">{describeOptions(item.selectedOptions, item.assembly).join(", ")}</p>
              </li>
            ))}
          </ul>

          <div className="text-sm text-gray-700">
            <p className="font-medium">Send to:</p>
            <p>{order.shippingAddress.fullName}, {order.shippingAddress.address}, {order.shippingAddress.city}, {order.shippingAddress.postcode}</p>
            {order.shippingAddress.phone && <p>Phone: {order.shippingAddress.phone}</p>}
          </div>

          <p className="border-t pt-2 font-bold">Total: {formatPrice(order.total)}</p>
        </div>
      ))}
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
