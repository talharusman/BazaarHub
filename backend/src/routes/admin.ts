import { Router, Response } from "express";
import mongoose from "mongoose";
import User from "../models/User";
import Product from "../models/Product";
import Order from "../models/Order";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";
import { connectDB } from "../db";

const router = Router();

// Every admin route needs a logged-in admin
router.use(requireAuth, requireRole("admin"));

// List all sellers (without their password hash)
router.get("/sellers", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const sellers = await User.find({ role: "seller" }).select("name email approved").sort({ _id: -1 });
    res.json(sellers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Approve or block a seller. Body: { approved: true } or { approved: false }
router.put("/sellers/:id", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const id = String(req.params.id);
    if (typeof req.body.approved !== "boolean") return res.status(400).json({ error: "approved must be true or false" });
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Seller not found" });

    // Only sellers can be changed here, never buyers or admins
    const seller = await User.findOneAndUpdate(
      { _id: id, role: "seller" },
      { approved: req.body.approved },
      { new: true }
    ).select("name email approved");
    if (!seller) return res.status(404).json({ error: "Seller not found" });
    res.json(seller);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// List all buyers (without their password hash)
router.get("/buyers", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    res.json(await User.find({ role: "buyer" }).select("name email").sort({ _id: -1 }));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// List all orders, newest first, with the names of the buyer and the seller
router.get("/orders", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    // select: the delivery address and phone are not sent, because the admin page does not need them
    const orders = await Order.find().select("buyer seller items total status createdAt").sort({ createdAt: -1 }).populate("buyer", "name email").populate("seller", "name email");
    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// List all products (any status), with the name of the seller
router.get("/products", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const products = await Product.find().select("title basePrice compareAtPrice category images status seller").populate("seller", "name email").sort({ _id: -1 });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Approve or hide a product. Body: { status: "approved" } or { status: "hidden" }
router.put("/products/:id", async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const id = String(req.params.id);
    if (req.body.status !== "approved" && req.body.status !== "hidden") {
      return res.status(400).json({ error: "status must be approved or hidden" });
    }
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Product not found" });

    const product = await Product.findByIdAndUpdate(id, { status: req.body.status }, { new: true })
      .select("title basePrice compareAtPrice category images status seller")
      .populate("seller", "name email");
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
