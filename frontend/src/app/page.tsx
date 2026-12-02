"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

// The answer the backend sends from /api/health
type Health = {
  status: string;
  app: string;
  database: string;
};

// Home page: for now it only checks that the backend is alive.
// It is a client component because it uses useState and useEffect (browser only).
export default function HomePage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Health>("/health")
      .then(setHealth)
      .catch(() => setError("Cannot reach the backend"));
  }, []);

  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-bold">Welcome to BazaarHub</h1>
      {error && <p className="text-red-600">{error}</p>}
      {!health && !error && <p>Checking the backend...</p>}
      {health && (
        <p className="text-green-700">
          Backend: {health.status} | Database: {health.database}
        </p>
      )}
    </div>
  );
}
