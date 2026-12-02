"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { saveLogin } from "@/lib/auth";
import { AuthResponse, Role } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Signup page: create an account as buyer or seller
export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("buyer");
  const [loading, setLoading] = useState(false);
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
    <Card className="mx-auto mt-6 max-w-sm">
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" className="h-11" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password (6+ characters)</Label>
            <Input id="password" type="password" className="h-11" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <div className="flex gap-2">
            <Button type="button" className="h-11 flex-1" variant={role === "buyer" ? "default" : "outline"} onClick={() => setRole("buyer")}>
              I want to buy
            </Button>
            <Button type="button" className="h-11 flex-1" variant={role === "seller" ? "default" : "outline"} onClick={() => setRole("seller")}>
              I want to sell
            </Button>
          </div>
          <Button type="submit" className="h-11 w-full" disabled={loading}>
            {loading ? "Creating..." : "Sign up"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
