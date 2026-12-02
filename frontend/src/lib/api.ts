// Base address of the backend. It comes from the .env file.
const API_URL = process.env.NEXT_PUBLIC_API_URL;

// One small fetch helper: calls the backend and returns the JSON answer
export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  if (!res.ok) throw new Error(`Request failed with status ${res.status}`);
  return res.json();
}
