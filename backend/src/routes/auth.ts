import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { requireAuth, AuthRequest } from "../middleware/auth";
import { connectDB } from "../db";

const router = Router();

// Make a login token that lasts 7 days
function makeToken(id: string, role: string): string {
  return jwt.sign({ id, role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });
}

// The user data we send to the browser (never the password hash)
function publicUser(user: InstanceType<typeof User>) {
  return { id: user._id, name: user.name, email: user.email, role: user.role, approved: user.approved };
}

// Sign up as a buyer or a seller (admin cannot be created here)
router.post("/signup", async (req: Request, res: Response) => {
  try {
    await connectDB();
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ error: "Name, email and a password of 6+ characters are required" });
    }
    if (role !== "buyer" && role !== "seller") {
      return res.status(400).json({ error: "Role must be buyer or seller" });
    }
    const exists = await User.findOne({ email: String(email).toLowerCase() });
    if (exists) return res.status(400).json({ error: "This email is already used" });

    const passwordHash = await bcrypt.hash(password, 10);
    // New sellers wait for admin approval
    const user = await User.create({ name, email, passwordHash, role, approved: role === "buyer" });
    res.status(201).json({ token: makeToken(String(user._id), user.role), user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Log in with email and password
router.post("/login", async (req: Request, res: Response) => {
  try {
    await connectDB();
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || "").toLowerCase() });
    const ok = user && (await bcrypt.compare(String(password || ""), user.passwordHash));
    if (!user || !ok) return res.status(400).json({ error: "Wrong email or password" });

    res.json({ token: makeToken(String(user._id), user.role), user: publicUser(user) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get the logged-in user (the frontend uses this to check the token)
router.get("/me", requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const user = await User.findById(req.user?.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(publicUser(user));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
