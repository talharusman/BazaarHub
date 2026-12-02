import { getToken } from "@/lib/auth";

// Base address of the backend. It comes from the .env file.
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// One small fetch helper: calls the backend, adds the login token, returns the JSON answer
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {};
  // File uploads (FormData) set their own Content-Type, so only JSON gets this header
  if (!(options.body instanceof FormData)) headers["Content-Type"] = "application/json";
  const token = typeof window !== "undefined" ? getToken() : null;
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers: { ...headers, ...options.headers } });
  const data = await res.json().catch(() => ({}));
  // The backend sends { error: "..." } when something is wrong
  if (!res.ok) throw new Error(data.error || `Request failed with status ${res.status}`);
  return data as T;
}
