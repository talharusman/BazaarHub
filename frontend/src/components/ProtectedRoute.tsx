"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/auth";
import { Role } from "@/types";

// Wrap a page with this to allow only some roles. Others are sent to /login.
// This only hides pages in the browser. The real protection is in the backend (requireRole).
export default function ProtectedRoute({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const [allowed, setAllowed] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (user && roles.includes(user.role)) {
      // localStorage only exists in the browser, so we must read it inside useEffect
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAllowed(true);
    } else {
      router.push("/login");
    }
  }, [roles, router]);

  if (!allowed) return <p>Loading...</p>;
  return <>{children}</>;
}
