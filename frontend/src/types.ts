// The three kinds of user
export type Role = "buyer" | "seller" | "admin";

// A logged-in user, as sent by the backend
export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  approved: boolean;
};

// The answer of /auth/login and /auth/signup
export type AuthResponse = {
  token: string;
  user: User;
};
