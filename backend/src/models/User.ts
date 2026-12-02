import mongoose from "mongoose";
import { Role } from "../types";

// Shape of a user document in MongoDB
export type UserDoc = {
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
  approved: boolean;
};

const userSchema = new mongoose.Schema<UserDoc>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["buyer", "seller", "admin"], default: "buyer" },
  // Sellers need admin approval. Buyers and admin are approved by default.
  approved: { type: Boolean, default: true },
});

// Reuse the model if it already exists (needed when the code reloads)
const User = mongoose.models.User || mongoose.model<UserDoc>("User", userSchema);
export default User;
