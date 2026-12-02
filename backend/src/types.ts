// The three kinds of user
export type Role = "buyer" | "seller" | "admin";

// What we store inside the login token
export type TokenData = {
  id: string;
  role: Role;
};
