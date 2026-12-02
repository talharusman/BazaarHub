import Link from "next/link";

// Top bar shown on every page (links by role come in Phase 2)
export default function Navbar() {
  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="text-xl font-bold">
          BazaarHub
        </Link>
        <Link href="/login" className="flex h-11 items-center px-2 text-sm">
          Login
        </Link>
      </nav>
    </header>
  );
}
