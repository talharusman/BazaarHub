"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { Order } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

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
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My orders</h1>
      {orders.length === 0 && <p>You have no orders yet.</p>}

      {orders.map((order) => (
        <div key={order._id} className="space-y-3 rounded-lg border p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">{new Date(order.createdAt).toLocaleString()}</span>
            <Badge>{order.status}</Badge>
          </div>

          <ul className="space-y-2 text-sm">
            {order.items.map((item, index) => (
              <li key={index}>
                <p className="font-medium">{item.qty} x {item.title} - {formatPrice(item.unitPrice * item.qty)}</p>
                <p className="text-xs text-gray-600">{describeOptions(item.selectedOptions, item.assembly).join(", ")}</p>
              </li>
            ))}
          </ul>

          <p className="border-t pt-2 font-bold">Total: {formatPrice(order.total)}</p>
        </div>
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
