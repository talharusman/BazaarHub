"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { getUser, clearLogin } from "@/lib/auth";
import { User } from "@/types";
import { Button } from "@/components/ui/button";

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

  return (
    <header className="border-b border-[#E6DACB] bg-[#FAF6F1]">
      <nav className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between px-4">
        <Link href="/" className="flex h-11 items-center font-display text-2xl">
          Bazaar<span className="text-[#C96F4A]">Hub</span><span className="text-[#E0A458]">.</span>
        </Link>
        {user?.role === "seller" && (
          <span className="mr-auto ml-3 hidden rounded-full bg-[#23201D] px-3 py-1 text-xs font-semibold tracking-widest text-[#E0A458] uppercase sm:inline">
            Seller Studio
          </span>
        )}

        <div className="flex flex-wrap items-center">
          {!user && (
            <>
              <Link href="/login" className={linkClass}>Login</Link>
              <Link href="/signup" className={linkClass}>Sign up</Link>
            </>
          )}
          {user?.role === "buyer" && (
            <>
              <Link href="/cart" className={linkClass}>Cart</Link>
              <Link href="/orders" className={linkClass}>My orders</Link>
            </>
          )}
          {user?.role === "seller" && (
            <>
              <Link href="/seller/products" className={linkClass}>My products</Link>
              <Link href="/seller/products/new" className={linkClass}>Add product</Link>
              <Link href="/seller/orders" className={linkClass}>Orders</Link>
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
