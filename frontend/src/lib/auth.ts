import { User } from "@/types";

// Save the token and user in the browser after login
export function saveLogin(token: string, user: User) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  // Tell the Navbar that the login changed
  window.dispatchEvent(new Event("auth-changed"));
}

// Read the token (null if not logged in)
export function getToken(): string | null {
  return localStorage.getItem("token");
}

// Read the saved user (null if not logged in)
export function getUser(): User | null {
  const text = localStorage.getItem("user");
  return text ? (JSON.parse(text) as User) : null;
}

// Remove the token and user (log out)
export function clearLogin() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.dispatchEvent(new Event("auth-changed"));
}
