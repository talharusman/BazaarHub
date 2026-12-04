"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Bell, ChevronDown, Heart, LogOut, MessageCircle, ShoppingBag } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { getUser, clearLogin } from "@/lib/auth";
import { User } from "@/types";
import { Button } from "@/components/ui/button";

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
            Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span>
          </Link>
          <span className="flex items-center gap-2 rounded-full bg-[#23201D] px-3 py-1 text-[11px] font-semibold tracking-widest text-[#E0A458] uppercase">
            <ShoppingBag className="size-3" /> Seller Studio
          </span>
          <div className="ml-auto flex items-center gap-1">
            <button type="button" className={iconClass} onClick={notReady} aria-label="Messages"><MessageCircle className="size-5" /></button>
            <button type="button" className={iconClass} onClick={notReady} aria-label="Notifications"><Bell className="size-5" /></button>
            <button type="button" onClick={notReady} className="flex h-11 items-center gap-2 rounded-full border border-[#E6DACB] bg-white pr-3 pl-1.5 text-sm font-medium">
              <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#C96F4A] to-[#E0A458] text-xs font-semibold text-white uppercase">{name.slice(0, 2)}</span>
              <span className="hidden sm:inline">{name}</span>
              <ChevronDown className="size-3" />
            </button>
            <button type="button" className={iconClass} onClick={onLogout} aria-label="Log out" title="Log out"><LogOut className="size-5" /></button>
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
  const linkClass = "flex h-11 min-w-11 items-center justify-center px-2 text-sm";

  // The sign in and sign up pages have their own brand panel, so no top bar there
  if (pathname === "/login" || pathname === "/signup") return null;

  // Sellers get their own header
  if (user?.role === "seller") return <SellerHeader name={user.name} pathname={pathname} onLogout={logout} />;

  return (
    <header className="border-b border-[#E6DACB] bg-[#FAF6F1]">
      <nav className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between px-4">
        <Link href="/" className="flex h-11 items-center font-display text-2xl">
          Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span>
        </Link>
        <div className="flex flex-wrap items-center">
          {!user && (
            <>
              <Link href="/login" className={linkClass}>Login</Link>
              <Link href="/signup" className={linkClass}>Sign up</Link>
            </>
          )}
          {user?.role === "buyer" && (
            <>
              <button type="button" className={linkClass} onClick={notReady} aria-label="Wishlist"><Heart className="size-5" /></button>
              <Link href="/cart" className={linkClass} aria-label="Basket"><ShoppingBag className="size-5" /></Link>
              <Link href="/orders" className={linkClass}>My orders</Link>
            </>
          )}
          {user?.role === "admin" && (
            <Link href="/admin" className={linkClass}>Admin</Link>
          )}
          {user && (
            <>
              <span className="hidden px-2 text-sm text-gray-500 sm:inline">{user.name}</span>
              <Button variant="outline" className="h-11" onClick={logout}>Log out</Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
