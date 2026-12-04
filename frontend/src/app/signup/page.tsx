"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import { api } from "@/lib/api";
import { saveLogin } from "@/lib/auth";
import { AuthResponse, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// Signup page: create an account as buyer or seller
export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  // Send the form to the backend, save the token, go home
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api<AuthResponse>("/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password, role }),
      });
      saveLogin(data.token, data.user);
      if (role === "seller") toast.info("Your seller account must be approved by an admin");
      router.push("/");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Signup failed");
    }
    setLoading(false);
  }

  return (
    <div className="grid overflow-hidden rounded-2xl border border-[#E6DACB] md:min-h-[85vh] md:grid-cols-2">
      {/* Brand panel: the short version on phones, the full text on wide screens */}
      <aside className="flex flex-col gap-6 bg-[#2A2521] bg-[radial-gradient(circle_at_18%_12%,rgba(224,164,88,.3),transparent_60%),radial-gradient(circle_at_88%_92%,rgba(201,111,74,.42),transparent_62%)] p-7 text-[#FAF6F1] md:p-12">
        <Link href="/" className="flex h-11 items-center font-display text-2xl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.svg" alt="" className="mr-2 inline-block size-8 rounded-lg ring-1 ring-white/20 align-middle" />
          Bazaar<span className="text-[#E0A458]">Hub</span><span className="text-[#C96F4A]">.</span>
        </Link>
        <div className="md:my-auto">
          <p className="text-xs font-semibold tracking-widest text-[#E0A458] uppercase">Join BazaarHub</p>
          <h2 className="mt-3 font-display text-3xl leading-tight md:text-5xl">
            Buy or sell, with <em className="text-[#E0A458]">one account</em>
          </h2>
          <p className="mt-4 hidden max-w-sm text-white/75 md:block">
            Create an account to shop, or to list your own products as a seller.
          </p>
          <ul className="mt-6 hidden space-y-3 text-sm text-white/80 md:block">
            {["See the price update as you choose", "Every option shown in your basket", "Follow your order status"].map((perk) => (
              <li key={perk} className="flex items-center gap-3">
                <Check className="size-4 text-[#E0A458]" /> {perk}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <section className="flex items-center justify-center p-6 md:p-12">
        <div className="w-full max-w-md">
          <Link href="/" className="inline-flex h-11 items-center gap-2 text-sm text-[#7C7267] hover:text-[#23201D]">
            <ArrowLeft className="size-4" /> Back to shopping
          </Link>
          <div className="mt-3 grid grid-cols-2 rounded-full border border-[#E6DACB] bg-[#F1E9DF] p-1 text-sm font-semibold">
            <Link href="/login" className="flex h-11 items-center justify-center rounded-full text-[#7C7267] hover:text-[#23201D]">Sign in</Link>
            <Link href="/signup" className="flex h-11 items-center justify-center rounded-full bg-[#23201D] text-[#FAF6F1]">Create account</Link>
          </div>

          <h1 className="mt-7 font-display text-3xl">Create your account</h1>
          <p className="mt-2 text-sm text-[#7C7267]">Choose whether you want to buy or sell.</p>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" autoComplete="name" className="h-12 rounded-xl bg-white px-4" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" className="h-12 rounded-xl bg-white px-4" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password (6+ characters)</Label>
            <div className="relative">
              <Input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" className="h-12 rounded-xl bg-white px-4 pr-12" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
              <button type="button" className="absolute top-0.5 right-0.5 flex size-11 items-center justify-center text-[#7C7267]" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" aria-pressed={role === "buyer"} className={`h-12 flex-1 rounded-xl ${role === "buyer" ? "border-[#C96F4A] bg-[#C96F4A]/10 text-[#A8522F]" : "bg-white"}`} onClick={() => setRole("buyer")}>
                I want to buy
              </Button>
              <Button type="button" variant="outline" aria-pressed={role === "seller"} className={`h-12 flex-1 rounded-xl ${role === "seller" ? "border-[#C96F4A] bg-[#C96F4A]/10 text-[#A8522F]" : "bg-white"}`} onClick={() => setRole("seller")}>
                I want to sell
              </Button>
            </div>
            <Button type="submit" className="h-12 w-full rounded-full bg-[#C96F4A] text-base font-semibold text-white hover:bg-[#A8522F]" disabled={loading}>
              {loading ? "Creating..." : "Create account →"}
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
