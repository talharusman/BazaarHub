"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bell, ChartColumn, CreditCard, LayoutDashboard, Menu, MessageCircle, Package, Settings, ShoppingBag, Store, Tags, User, ClipboardList } from "lucide-react";
import { api } from "@/lib/api";
import { clearLogin, getUser } from "@/lib/auth";
import { AdminOrder, AdminProduct, BuyerRow, SellerRow } from "@/types";
import { describeOptions, formatPrice } from "@/lib/price";
import ProtectedRoute from "@/components/ProtectedRoute";
import { AccountMenu } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// The sidebar. Views listed in "built" work; the others show "Feature not completed".
const menu = [
  { title: "Overview", items: [{ name: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Manage",
    items: [
      { name: "Sellers", icon: Store },
      { name: "Products", icon: ShoppingBag },
      { name: "Buyers", icon: User },
      { name: "Orders", icon: ClipboardList },
      { name: "Categories", icon: Tags },
    ],
  },
  { title: "Finance", items: [{ name: "Reports", icon: ChartColumn }, { name: "Payouts", icon: CreditCard }] },
  { title: "Support", items: [{ name: "Messages", icon: MessageCircle }, { name: "Settings", icon: Settings }] },
];

const built = ["Dashboard", "Sellers", "Products", "Buyers", "Orders", "Categories"];

const panelClass = "rounded-xl border border-[#E6DACB] bg-white";
const buttonClass = "h-11 rounded-full px-4 text-xs font-semibold";
const primaryClass = `${buttonClass} bg-[#C96F4A] text-white hover:bg-[#A8522F]`;

// Colours of the status labels
const statusClass: Record<string, string> = {
  approved: "bg-[#2F6B4F]/10 text-[#2F6B4F]",
  pending: "bg-[#E0A458]/20 text-[#8A5F1E]",
  waiting: "bg-[#E0A458]/20 text-[#8A5F1E]",
  hidden: "bg-[#F1E9DF] text-[#7C7267]",
  New: "bg-[#C96F4A]/15 text-[#A8522F]",
  Confirmed: "bg-[#E0A458]/20 text-[#8A5F1E]",
  Shipped: "bg-[#23201D]/10 text-[#23201D]",
  Delivered: "bg-[#2F6B4F]/10 text-[#2F6B4F]",
};

// Small rounded label showing a status
function Status({ value }: { value: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide uppercase ${statusClass[value]}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {value === "waiting" ? "Waiting / blocked" : value}
    </span>
  );
}

// Heading at the top of each view
function Heading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div>
      <p className="text-xs font-semibold tracking-widest text-[#A8522F] uppercase">{eyebrow}</p>
      <h1 className="mt-2 font-display text-3xl">{title}</h1>
      <p className="mt-2 text-sm text-[#7C7267]">{text}</p>
    </div>
  );
}

// One number card
function Card({ label, value, note }: { label: string; value: number | string; note: string }) {
  return (
    <div className={`${panelClass} p-5`}>
      <p className="text-[11px] font-semibold tracking-widest text-[#7C7267] uppercase">{label}</p>
      <p className="mt-2 font-display text-4xl">{value}</p>
      <p className="mt-1 text-xs text-[#7C7267]">{note}</p>
    </div>
  );
}

// The page shown for anything that is not built yet
function NotReady({ name, onBack }: { name: string; onBack: () => void }) {
  return (
    <div className="space-y-6">
      <Heading eyebrow="Section" title={name} text="This part of the admin portal is not built yet." />
      <div className={`${panelClass} flex flex-col items-center gap-3 px-6 py-16 text-center`}>
        <Package className="size-10 text-[#A8522F]" />
        <h2 className="font-display text-xl">Feature not completed</h2>
        <p className="max-w-sm text-sm text-[#7C7267]">&quot;{name}&quot; is not implemented yet.</p>
        <Button className={primaryClass} onClick={onBack}>Back to dashboard</Button>
      </div>
    </div>
  );
}

type DashboardProps = { sellers: SellerRow[]; products: AdminProduct[]; orders: AdminOrder[]; open: (view: string) => void };

// Dashboard: counts taken from the lists. Revenue, sales charts and refunds are not built (no real payments).
function Dashboard({ sellers, products, orders, open }: DashboardProps) {
  const count = (status: string) => products.filter((p) => p.status === status).length;
  const now = new Date();
  const thisMonth = orders.filter((o) => new Date(o.createdAt).getMonth() === now.getMonth() && new Date(o.createdAt).getFullYear() === now.getFullYear()).length;
  const average = orders.length ? formatPrice(orders.reduce((sum, o) => sum + o.total, 0) / orders.length) : "—";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Heading eyebrow="Overview" title="Welcome back" text="Live counts from the marketplace." />
        <Button variant="outline" className={buttonClass} onClick={() => open("Export")}>Export</Button>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Card label="Total sellers" value={sellers.length} note="Registered on the marketplace" />
        <Card label="Waiting or blocked" value={sellers.filter((s) => !s.approved).length} note="Not approved" />
        <Card label="Total products" value={products.length} note="Listed by sellers" />
        <Card label="Approved products" value={count("approved")} note="Live now" />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card label="Pending products" value={count("pending")} note="Awaiting your review" />
        <Card label="Hidden products" value={count("hidden")} note="Not visible to buyers" />
        <Card label="Revenue" value="—" note="Coming soon" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.55fr_1fr]">
        <button type="button" onClick={() => open("Sales")} className={`${panelClass} flex min-h-72 flex-col items-center justify-center p-6`}>
          <ChartColumn className="size-8 text-[#A8522F]" />
          <span className="mt-3 font-display text-xl">Sales data coming soon</span>
          <span className="mt-1 text-sm text-[#7C7267]">No invented numbers are shown.</span>
        </button>
        <div className={`${panelClass} min-w-0 p-5`}>
          <h2 className="font-display text-lg">Newest products</h2>
          <ul className="mt-2 divide-y divide-[#E6DACB]">
            {products.slice(0, 4).map((p) => (
              <li key={p._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <span className="min-w-0 truncate">{p.title}</span>
                <Status value={p.status} />
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <button type="button" onClick={() => open("Orders")} className="text-left">
          <Card label="Total orders" value={orders.length} note="All sellers" />
        </button>
        <Card label="Orders this month" value={thisMonth} note="Placed this month" />
        <Card label="Average order value" value={average} note="Demo checkout, no payments" />
        <button type="button" onClick={() => open("Refunds issued")} className="text-left">
          <Card label="Refunds issued" value="—" note="Coming soon" />
        </button>
      </div>
    </div>
  );
}

type ToolbarProps = { query: string; setQuery: (q: string) => void; chips: string[]; chip: string; setChip: (c: string) => void; count: number };

// Search box and status filters above a table
function Toolbar({ query, setQuery, chips, chip, setChip, count }: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-[#E6DACB] p-4">
      <Input className="h-11 w-full rounded-full bg-[#FAF6F1] px-4 sm:w-64" placeholder="Search..." value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {chips.map((c) => (
          <button key={c} type="button" aria-pressed={chip === c} onClick={() => setChip(c)} className={`h-11 rounded-full px-4 text-xs font-medium capitalize ${chip === c ? "bg-[#23201D] text-white" : "bg-[#F1E9DF] text-[#7C7267]"}`}>
            {c}
          </button>
        ))}
      </div>
      <span className="ml-auto text-xs text-[#7C7267]">{count} shown</span>
    </div>
  );
}

type SellersProps = {
  sellers: SellerRow[];
  products: AdminProduct[];
  change: (seller: SellerRow, approved: boolean) => void;
  open: (view: string) => void;
};

// Sellers table: approve, block and view details
function Sellers({ sellers, products, change, open }: SellersProps) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("all");
  const [detailId, setDetailId] = useState("");

  const shown = sellers.filter(
    (s) => (chip === "all" || (chip === "approved") === s.approved) && `${s.name} ${s.email}`.toLowerCase().includes(query.toLowerCase())
  );
  const detail = sellers.find((s) => s._id === detailId);
  const productCount = (seller: SellerRow) => products.filter((p) => p.seller?.email === seller.email).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Heading eyebrow="Marketplace" title="Sellers" text="Approve, block and review every seller." />
        <Button className={primaryClass} onClick={() => open("Invite seller")}>+ Invite seller</Button>
      </div>

      <div className={`${panelClass} overflow-hidden`}>
        <Toolbar query={query} setQuery={setQuery} chips={["all", "approved", "waiting"]} chip={chip} setChip={setChip} count={shown.length} />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Seller</TableHead>
              <TableHead>Products</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((seller) => (
              <TableRow key={seller._id}>
                <TableCell>
                  <p className="font-display text-base">{seller.name}</p>
                  <p className="text-xs text-[#7C7267]">{seller.email}</p>
                </TableCell>
                <TableCell>{productCount(seller)}</TableCell>
                <TableCell><Status value={seller.approved ? "approved" : "waiting"} /></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button className={primaryClass} disabled={seller.approved} onClick={() => change(seller, true)}>Approve</Button>
                    <Button variant="outline" className={buttonClass} disabled={!seller.approved} onClick={() => change(seller, false)}>Block</Button>
                    <Button variant="outline" className={buttonClass} onClick={() => setDetailId(seller._id)}>View details</Button>
                    <Button variant="outline" className={`${buttonClass} text-red-700`} onClick={() => open("Delete seller")}>Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && <p className="p-10 text-center text-[#7C7267]">No sellers match that.</p>}
      </div>

      <Dialog open={Boolean(detail)} onOpenChange={() => setDetailId("")}>
        <DialogContent>
          <DialogTitle className="font-display text-xl">{detail?.name}</DialogTitle>
          {detail && (
            <div className="space-y-2 text-sm">
              <p>Email: {detail.email}</p>
              <p>Products listed: {productCount(detail)}</p>
              <Status value={detail.approved ? "approved" : "waiting"} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

type ProductsProps = {
  products: AdminProduct[];
  change: (product: AdminProduct, status: "approved" | "hidden") => void;
  open: (view: string) => void;
};

// Products table: approve, hide and view details
function Products({ products, change, open }: ProductsProps) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("all");
  const [detailId, setDetailId] = useState("");

  const shown = products.filter(
    (p) => (chip === "all" || p.status === chip) && `${p.title} ${p.seller?.name} ${p.category}`.toLowerCase().includes(query.toLowerCase())
  );
  const detail = products.find((p) => p._id === detailId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Heading eyebrow="Catalogue" title="Products" text="Every listing, with its photo, price and review status." />
        <Button variant="outline" className={buttonClass} onClick={() => open("Export CSV")}>Export CSV</Button>
      </div>

      <div className={`${panelClass} overflow-hidden`}>
        <Toolbar query={query} setQuery={setQuery} chips={["all", "approved", "pending", "hidden"]} chip={chip} setChip={setChip} count={shown.length} />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((product) => (
              <TableRow key={product._id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="size-13 shrink-0 overflow-hidden rounded-lg bg-[#F1E9DF]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {product.images?.[0] && <img src={product.images[0]} alt="" className="size-full object-cover" />}
                    </div>
                    <p className="max-w-60 font-display text-base whitespace-normal">{product.title}</p>
                  </div>
                </TableCell>
                <TableCell>{product.seller?.name ?? "Unknown"}</TableCell>
                <TableCell>{product.category}</TableCell>
                <TableCell>{formatPrice(product.basePrice)}</TableCell>
                <TableCell><Status value={product.status} /></TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button className={primaryClass} disabled={product.status === "approved"} onClick={() => change(product, "approved")}>Approve</Button>
                    <Button variant="outline" className={buttonClass} disabled={product.status === "hidden"} onClick={() => change(product, "hidden")}>Hide</Button>
                    <Button variant="outline" className={buttonClass} onClick={() => setDetailId(product._id)}>View details</Button>
                    <Button variant="outline" className={`${buttonClass} text-red-700`} onClick={() => open("Delete product")}>Delete</Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && <p className="p-10 text-center text-[#7C7267]">No products match that.</p>}
      </div>

      <Dialog open={Boolean(detail)} onOpenChange={() => setDetailId("")}>
        <DialogContent>
          <DialogTitle className="font-display text-xl">{detail?.title}</DialogTitle>
          {detail && (
            <div className="space-y-2 text-sm">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {detail.images?.[0] && <img src={detail.images[0]} alt="" className="size-28 rounded-lg object-cover" />}
              <p>Seller: {detail.seller?.name ?? "Unknown"}</p>
              <p>Category: {detail.category}</p>
              <p>Base price: {formatPrice(detail.basePrice)}</p>
              <p>Compare-at price: {detail.compareAtPrice > 0 ? formatPrice(detail.compareAtPrice) : "—"}</p>
              <Status value={detail.status} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Buyers table: who they are and what they ordered
function Buyers({ buyers, orders }: { buyers: BuyerRow[]; orders: AdminOrder[] }) {
  const [query, setQuery] = useState("");
  const shown = buyers.filter((b) => `${b.name} ${b.email}`.toLowerCase().includes(query.toLowerCase()));
  const ordersOf = (buyer: BuyerRow) => orders.filter((o) => o.buyer?.email === buyer.email);

  return (
    <div className="space-y-5">
      <Heading eyebrow="Marketplace" title="Buyers" text="Every buyer account and their orders." />
      <div className={`${panelClass} overflow-hidden`}>
        <Toolbar query={query} setQuery={setQuery} chips={[]} chip="" setChip={() => {}} count={shown.length} />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Buyer</TableHead>
              <TableHead>Orders</TableHead>
              <TableHead className="text-right">Order value</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((buyer) => (
              <TableRow key={buyer._id}>
                <TableCell>
                  <p className="font-display text-base">{buyer.name}</p>
                  <p className="text-xs text-[#7C7267]">{buyer.email}</p>
                </TableCell>
                <TableCell>{ordersOf(buyer).length}</TableCell>
                <TableCell className="text-right">{formatPrice(ordersOf(buyer).reduce((sum, o) => sum + o.total, 0))}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && <p className="p-10 text-center text-[#7C7267]">No buyers match that.</p>}
      </div>
    </div>
  );
}

// Orders table: every order in the marketplace. The admin only looks; the seller changes the status.
function Orders({ orders }: { orders: AdminOrder[] }) {
  const [query, setQuery] = useState("");
  const [chip, setChip] = useState("all");
  const [detailId, setDetailId] = useState("");
  const orderNumber = (order: AdminOrder) => `#${order._id.slice(-6).toUpperCase()}`;

  const shown = orders.filter((o) => {
    const text = [orderNumber(o), o.buyer?.name, o.seller?.name, ...o.items.map((i) => i.title)].join(" ");
    return (chip === "all" || o.status === chip) && text.toLowerCase().includes(query.toLowerCase());
  });
  const detail = orders.find((o) => o._id === detailId);

  return (
    <div className="space-y-5">
      <Heading eyebrow="Sales" title="Orders" text="Every order. Sellers update the status." />
      <div className={`${panelClass} overflow-hidden`}>
        <Toolbar query={query} setQuery={setQuery} chips={["all", "New", "Confirmed", "Shipped", "Delivered"]} chip={chip} setChip={setChip} count={shown.length} />
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Buyer</TableHead>
              <TableHead>Seller</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {shown.map((order) => (
              <TableRow key={order._id}>
                <TableCell>
                  <p className="font-display text-base">{orderNumber(order)}</p>
                  <p className="text-xs text-[#7C7267]">{new Date(order.createdAt).toLocaleDateString("en-GB", { dateStyle: "medium" })}</p>
                </TableCell>
                <TableCell>{order.buyer?.name ?? "Unknown"}</TableCell>
                <TableCell>{order.seller?.name ?? "Unknown"}</TableCell>
                <TableCell>{formatPrice(order.total)}</TableCell>
                <TableCell><Status value={order.status} /></TableCell>
                <TableCell className="text-right">
                  <Button variant="outline" className={buttonClass} onClick={() => setDetailId(order._id)}>View details</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {shown.length === 0 && <p className="p-10 text-center text-[#7C7267]">No orders match that.</p>}
      </div>

      <Dialog open={Boolean(detail)} onOpenChange={() => setDetailId("")}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogTitle className="font-display text-xl">{detail && `Order ${orderNumber(detail)}`}</DialogTitle>
          {detail && (
            <div className="space-y-3 text-sm">
              {detail.items.map((item, index) => (
                <div key={index}>
                  <p className="font-semibold">{item.qty} x {item.title} - {formatPrice(item.unitPrice * item.qty)}</p>
                  <p className="text-xs text-[#7C7267]">{describeOptions(item.selectedOptions, item.assembly).join(", ")}</p>
                </div>
              ))}
              <p className="font-display text-lg">Total: {formatPrice(detail.total)}</p>
              <Status value={detail.status} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Categories table: taken from the products, so there is nothing extra to store
function Categories({ products }: { products: AdminProduct[] }) {
  const names = [...new Set(products.map((p) => p.category || "No category"))].sort();
  const inCategory = (name: string) => products.filter((p) => (p.category || "No category") === name);

  return (
    <div className="space-y-5">
      <Heading eyebrow="Catalogue" title="Categories" text="The categories sellers have used on their products." />
      <div className={`${panelClass} overflow-hidden`}>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category</TableHead>
              <TableHead>Products</TableHead>
              <TableHead className="text-right">Approved</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {names.map((name) => (
              <TableRow key={name}>
                <TableCell className="font-display text-base">{name}</TableCell>
                <TableCell>{inCategory(name).length}</TableCell>
                <TableCell className="text-right">{inCategory(name).filter((p) => p.status === "approved").length}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// The admin portal: sidebar, top bar and the chosen view
function AdminContent() {
  const [sellers, setSellers] = useState<SellerRow[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [buyers, setBuyers] = useState<BuyerRow[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [view, setView] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    api<SellerRow[]>("/admin/sellers").then(setSellers).catch((error) => toast.error(error.message));
    api<AdminProduct[]>("/admin/products").then(setProducts).catch((error) => toast.error(error.message));
    api<BuyerRow[]>("/admin/buyers").then(setBuyers).catch((error) => toast.error(error.message));
    api<AdminOrder[]>("/admin/orders").then(setOrders).catch((error) => toast.error(error.message));
  }, []);

  // Show another view and close the phone menu
  function open(name: string) {
    setView(name);
    setMenuOpen(false);
  }

  // Log out and go to the login page
  function logout() {
    clearLogin();
    router.push("/login");
  }

  // Approve or block one seller, then update that row
  async function changeSeller(seller: SellerRow, approved: boolean) {
    try {
      const updated = await api<SellerRow>(`/admin/sellers/${seller._id}`, { method: "PUT", body: JSON.stringify({ approved }) });
      setSellers((old) => old.map((s) => (s._id === updated._id ? updated : s)));
      toast.success(approved ? "Seller approved" : "Seller blocked");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the seller");
    }
  }

  // Approve or hide one product, then update that row
  async function changeProduct(product: AdminProduct, status: "approved" | "hidden") {
    try {
      const updated = await api<AdminProduct>(`/admin/products/${product._id}`, { method: "PUT", body: JSON.stringify({ status }) });
      setProducts((old) => old.map((p) => (p._id === updated._id ? updated : p)));
      toast.success(status === "approved" ? "Product approved" : "Product hidden");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not change the product");
    }
  }

  const badges: Record<string, number> = { Sellers: sellers.length, Products: products.length, Buyers: buyers.length, Orders: orders.length };

  return (
    // fixed inset-0 lets the portal use the whole screen
    <div className="fixed inset-0 z-30 flex bg-[#FAF6F1]">
      {menuOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMenuOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 overflow-y-auto bg-[#23201D] p-4 text-white/75 lg:static ${menuOpen ? "block" : "hidden lg:block"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <p className="px-3 font-display text-2xl text-[#FAF6F1]"><img src="/logo.svg" alt="" className="mr-2 inline-block size-8 rounded-lg ring-1 ring-white/20 align-middle" />Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span></p>
        <p className="mt-2 px-3 text-[10px] font-semibold tracking-widest text-[#E0A458] uppercase">Admin portal</p>
        {menu.map((section) => (
          <div key={section.title} className="mt-4">
            <p className="px-3 text-[10px] font-semibold tracking-widest text-white/40 uppercase">{section.title}</p>
            {section.items.map(({ name, icon: Icon }) => (
              <button key={name} type="button" onClick={() => open(name)} className={`mt-1 flex h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium ${view === name ? "bg-[#C96F4A] text-white" : "hover:bg-white/10"}`}>
                <Icon className="size-4" />
                {name}
                {name in badges && <span className="ml-auto rounded-full bg-white/15 px-2 text-xs">{badges[name]}</span>}
              </button>
            ))}
          </div>
        ))}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-18 items-center gap-3 border-b border-[#E6DACB] px-4">
          <button type="button" className="flex size-11 items-center justify-center lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Menu">
            <Menu className="size-5" />
          </button>
          <p className="font-display text-xl">{view}</p>
          <button type="button" onClick={() => open("Global search")} className="ml-auto hidden h-11 w-80 rounded-full border border-[#E6DACB] bg-white px-4 text-left text-sm text-[#7C7267] md:block">
            Search sellers, products, buyers…
          </button>
          <button type="button" onClick={() => open("Notifications")} className="ml-auto flex size-11 items-center justify-center rounded-full border border-[#E6DACB] bg-white md:ml-0" aria-label="Notifications">
            <Bell className="size-4" />
          </button>
          <AccountMenu name={getUser()?.name ?? "Admin"} onLogout={logout} />
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {view === "Dashboard" && <Dashboard sellers={sellers} products={products} orders={orders} open={open} />}
          {view === "Buyers" && <Buyers buyers={buyers} orders={orders} />}
          {view === "Orders" && <Orders orders={orders} />}
          {view === "Categories" && <Categories products={products} />}
          {view === "Sellers" && <Sellers sellers={sellers} products={products} change={changeSeller} open={open} />}
          {view === "Products" && <Products products={products} change={changeProduct} open={open} />}
          {!built.includes(view) && <NotReady name={view} onBack={() => open("Dashboard")} />}
        </main>
      </div>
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
