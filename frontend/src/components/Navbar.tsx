"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Bell, ChevronDown, Heart, LogOut, MessageCircle, Package, ShoppingBag, ShoppingCart, User as UserIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { getUser, clearLogin } from "@/lib/auth";
import { api } from "@/lib/api";
import { Cart, User } from "@/types";

// The user's name chip. Clicking it opens a small menu with "Log out". Used by every role.
export function AccountMenu({ name, onLogout }: { name: string; onLogout: () => void }) {
  const [open, setOpen] = useState(false);
  // First letters of the first two words, for example "Demo Seller" -> "DS"
  const words = name.trim().split(/\s+/);
  const initials = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);

  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Account menu" className="flex h-12 items-center gap-2 rounded-full border border-[#E6DACB] bg-white px-1.5 text-sm sm:gap-2 sm:pr-3 font-medium">
        <span className="flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-[#C96F4A] to-[#E0A458] text-xs font-semibold text-white uppercase">{initials}</span>
        <span className="hidden max-w-40 truncate sm:inline">{name}</span>
        <ChevronDown className={`hidden size-4 sm:block ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <>
          {/* Invisible layer: a click anywhere else closes the menu */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute top-full right-0 z-50 mt-2 w-48 rounded-xl border border-[#E6DACB] bg-white p-1 shadow-xl">
            <p className="truncate border-b border-[#E6DACB] px-3 py-2 text-xs text-[#7C7267]">{name}</p>
            <button type="button" onClick={() => { setOpen(false); onLogout(); }} className="flex h-11 w-full items-center gap-2 rounded-lg px-3 text-sm font-medium hover:bg-[#F1E9DF]">
              <LogOut className="size-4" /> Log out
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// Tabs in the seller header. A tab without "href" is not built yet.
const sellerTabs = [
  { label: "My products", href: "/seller/products" },
  { label: "Add product", href: "/seller/products/new" },
  { label: "Orders", href: "/seller/orders" },
  { label: "Messages" },
  { label: "Payouts" },
  { label: "Settings" },
];

// Message for buttons whose feature does not exist yet
function notReady() {
  toast.info("This feature is not implemented yet");
}

// The seller's header: brand, "Seller Studio" label, icons, account and a row of tabs
function SellerHeader({ name, pathname, onLogout }: { name: string; pathname: string; onLogout: () => void }) {
  const iconClass = "flex size-11 items-center justify-center rounded-full hover:bg-[#F1E9DF]";
  const tabClass = "flex h-11 shrink-0 items-center rounded-lg px-4 text-sm font-medium";

  return (
    <header className="border-b border-[#E6DACB] bg-[#FAF6F1]">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex min-h-18 flex-wrap items-center gap-x-4">
          <Link href="/seller/products" className="flex h-11 items-center font-display text-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.svg" alt="" className="mr-2 inline-block size-8 align-middle" />
            Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span>
          </Link>
          <span className="flex items-center gap-2 rounded-full bg-[#23201D] px-3 py-1 text-[11px] font-semibold tracking-widest text-[#E0A458] uppercase">
            <ShoppingBag className="size-3" /> Seller Studio
          </span>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" className={iconClass} onClick={notReady} aria-label="Messages"><MessageCircle className="size-5" /></button>
            <button type="button" className={iconClass} onClick={notReady} aria-label="Notifications"><Bell className="size-5" /></button>
            <AccountMenu name={name} onLogout={onLogout} />
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto border-t border-[#E6DACB] py-2">
          {sellerTabs.map((tab) =>
            tab.href ? (
              <Link key={tab.label} href={tab.href} className={`${tabClass} ${pathname === tab.href ? "bg-[#23201D] text-[#FAF6F1]" : "text-[#7C7267] hover:bg-[#F1E9DF]"}`}>
                {tab.label}
              </Link>
            ) : (
              <button key={tab.label} type="button" onClick={notReady} className={`${tabClass} text-[#7C7267] hover:bg-[#F1E9DF]`}>
                {tab.label}
              </button>
            )
          )}
        </nav>
      </div>
    </header>
  );
}

// Top bar shown on every page. The links change with the user's role.
// It is a client component because it reads the login from localStorage.
export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);

  // Count the products in a buyer's basket: at start, on every page change, and when the basket changes
  useEffect(() => {
    if (user?.role !== "buyer") return;
    const load = () => {
      api<Cart>("/cart")
        .then((cart) => setCartCount(cart.items.reduce((sum, item) => sum + item.qty, 0)))
        .catch(() => {});
    };
    load();
    window.addEventListener("cart-changed", load);
    return () => window.removeEventListener("cart-changed", load);
  }, [user, pathname]);

  // Read the user at start, and again whenever the login changes
  useEffect(() => {
    const load = () => setUser(getUser());
    load();
    window.addEventListener("auth-changed", load);
    return () => window.removeEventListener("auth-changed", load);
  }, []);

  // Log out and go to the login page
  function logout() {
    clearLogin();
    router.push("/login");
  }

  // h-11 and min-w-11 make every link at least 44px (easy to tap)
  const linkClass = "flex h-11 min-w-11 items-center justify-center text-sm sm:px-2";

  // The sign in and sign up pages have their own brand panel, so no top bar there
  if (pathname === "/login" || pathname === "/signup") return null;
  // The admin portal has its own sidebar and top bar
  if (pathname === "/admin") return null;

  // Sellers get their own header
  if (user?.role === "seller") return <SellerHeader name={user.name} pathname={pathname} onLogout={logout} />;

  return (
    <header className="border-b border-[#E6DACB] bg-[#FAF6F1]">
      <nav className="mx-auto flex min-h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:px-4">
        <Link href="/" className="flex h-11 items-center font-display text-lg sm:text-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="mr-1 inline-block size-7 align-middle sm:mr-2 sm:size-8" />
          Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span>
        </Link>
        <div className="flex shrink-0 items-center">
          {(!user || user.role === "buyer") && (
            <>
              <button type="button" className={linkClass} onClick={notReady} aria-label="Wishlist"><Heart className="size-5" /></button>
              <Link href="/cart" className={`${linkClass} relative`} aria-label="Basket">
                <ShoppingCart className="size-6" />
                {user && cartCount > 0 && (
                  <span className="absolute top-0 right-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C96F4A] px-1 text-xs font-bold text-white">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link href="/orders" className={linkClass} aria-label="My orders" title="My orders">
                <Package className="size-5 sm:hidden" />
                <span className="hidden sm:inline">My orders</span>
              </Link>
            </>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" className={linkClass}>Admin</Link>
          )}
          {user && <AccountMenu name={user.name} onLogout={logout} />}
          {/* Not logged in: a person icon where the name would be. It opens the sign in page. */}
          {!user && (
            <Link href="/login" className={linkClass} aria-label="Sign in" title="Sign in">
              <UserIcon className="size-5" />
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
}

// The three link columns of the footer. A link without "href" is not built yet.
const footerColumns = [
  { title: "Shop", links: [{ label: "Beds & frames" }, { label: "Bedding" }, { label: "Bath" }, { label: "Lighting" }, { label: "Sale" }] },
  { title: "Help", links: [{ label: "Track my order", href: "/orders" }, { label: "Delivery & returns" }, { label: "Contact support" }, { label: "Buyer protection" }] },
  { title: "Sell with us", links: [{ label: "Become a seller", href: "/signup" }, { label: "Seller handbook" }, { label: "Fees & payouts" }] },
];

// The one footer for the whole app (it is placed in layout.tsx)
export function Footer() {
  const pathname = usePathname();
  // The admin portal fills the whole screen, so it has no footer
  if (pathname === "/admin") return null;

  // These pages have a bar fixed to the bottom, so the footer needs extra space under it
  const hasBottomBar = pathname === "/cart" || pathname === "/checkout" || pathname.startsWith("/products/");
  const linkClass = "flex min-h-11 min-w-11 items-center text-sm text-white/60 hover:text-white";

  return (
    <footer className={`mt-10 bg-[#23201D] px-4 pt-12 text-white/60 ${hasBottomBar ? "pb-28" : "pb-6"}`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 border-b border-white/10 pb-8 sm:grid-cols-2 md:grid-cols-[1.7fr_1fr_1fr_1fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <p className="font-display text-3xl text-[#FAF6F1]"><img src="/logo.svg" alt="" className="mr-2 inline-block size-8 rounded-lg ring-1 ring-white/20 align-middle" />Bazaar<span className="text-[#C96F4A]">Hub</span>.</p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed">
              A marketplace for independent furniture and homeware makers. Small workshops, honest materials, made to last.
            </p>
          </div>
          {footerColumns.map((column) => (
            <div key={column.title}>
              <p className="mb-2 text-xs font-semibold tracking-widest text-[#E0A458] uppercase">{column.title}</p>
              {column.links.map((link: { label: string; href?: string }) =>
                link.href ? (
                  <Link key={link.label} href={link.href} className={linkClass}>{link.label}</Link>
                ) : (
                  <button key={link.label} type="button" onClick={notReady} className={linkClass}>{link.label}</button>
                )
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 text-xs text-white/45">
          <p>© 2026 BazaarHub. All rights reserved.</p>
          <div className="flex flex-wrap gap-3">
            {["Privacy", "Terms", "Cookies", "Accessibility"].map((name) => (
              <button key={name} type="button" onClick={notReady} className="h-11 min-w-11 hover:text-white">{name}</button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
