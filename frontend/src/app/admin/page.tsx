"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { AdminProduct, SellerRow } from "@/types";
import { formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Admin page: two tables. Sellers (approve or block) and products (approve or hide).
function AdminContent() {
  const [sellers, setSellers] = useState<SellerRow[] | null>(null);
  const [products, setProducts] = useState<AdminProduct[] | null>(null);

  useEffect(() => {
    api<SellerRow[]>("/admin/sellers")
      .then(setSellers)
      .catch((error) => toast.error(error.message));
    api<AdminProduct[]>("/admin/products")
      .then(setProducts)
      .catch((error) => toast.error(error.message));
  }, []);

  // Approve or block one seller, then update that row
  async function changeSeller(seller: SellerRow, approved: boolean) {
    try {
      const updated = await api<SellerRow>(`/admin/sellers/${seller._id}`, { method: "PUT", body: JSON.stringify({ approved }) });
      setSellers((old) => (old ? old.map((s) => (s._id === updated._id ? updated : s)) : old));
      toast.success(approved ? "Seller approved" : "Seller blocked");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the seller");
    }
  }

  // Approve or hide one product, then update that row
  async function changeProduct(product: AdminProduct, status: "approved" | "hidden") {
    try {
      const updated = await api<AdminProduct>(`/admin/products/${product._id}`, { method: "PUT", body: JSON.stringify({ status }) });
      setProducts((old) => (old ? old.map((p) => (p._id === updated._id ? updated : p)) : old));
      toast.success(status === "approved" ? "Product approved" : "Product hidden");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the product");
    }
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h1 className="text-2xl font-bold">Sellers</h1>
        {!sellers && <Skeleton className="h-24 w-full" />}
        {sellers && sellers.length === 0 && <p>No sellers yet.</p>}
        {sellers && sellers.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sellers.map((seller) => (
                <TableRow key={seller._id}>
                  <TableCell>{seller.name}</TableCell>
                  <TableCell>{seller.email}</TableCell>
                  <TableCell>
                    <Badge variant={seller.approved ? "default" : "secondary"}>{seller.approved ? "Approved" : "Blocked / waiting"}</Badge>
                  </TableCell>
                  <TableCell className="space-x-2">
                    <Button className="h-11" disabled={seller.approved} onClick={() => changeSeller(seller, true)}>Approve</Button>
                    <Button className="h-11" variant="outline" disabled={!seller.approved} onClick={() => changeSeller(seller, false)}>Block</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Products</h2>
        {!products && <Skeleton className="h-24 w-full" />}
        {products && products.length === 0 && <p>No products yet.</p>}
        {products && products.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Seller</TableHead>
                <TableHead>Base price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product._id}>
                  <TableCell className="whitespace-normal">{product.title}</TableCell>
                  <TableCell>{product.seller?.name ?? "Unknown"}</TableCell>
                  <TableCell>{formatPrice(product.basePrice)}</TableCell>
                  <TableCell>
                    <Badge variant={product.status === "approved" ? "default" : "secondary"}>{product.status}</Badge>
                  </TableCell>
                  <TableCell className="space-x-2">
                    <Button className="h-11" disabled={product.status === "approved"} onClick={() => changeProduct(product, "approved")}>Approve</Button>
                    <Button className="h-11" variant="outline" disabled={product.status === "hidden"} onClick={() => changeProduct(product, "hidden")}>Hide</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </div>
  );
}

// Admin page: only admins can see it
export default function AdminPage() {
  return (
    <ProtectedRoute roles={["admin"]}>
      <AdminContent />
    </ProtectedRoute>
  );
}
