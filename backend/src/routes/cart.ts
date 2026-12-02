import { Router, Response } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart";
import Product from "../models/Product";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";
import { connectDB } from "../db";
import { calcPrice, pickOptions } from "../utils/price";

const router = Router();

// A quantity must be a whole number from 1 to 99
function isValidQty(qty: unknown): qty is number {
  return typeof qty === "number" && Number.isInteger(qty) && qty >= 1 && qty <= 99;
}

// Find the cart of this user, or make an empty one
async function getOrCreateCart(userId?: string) {
  const cart = await Cart.findOne({ user: userId });
  return cart || (await Cart.create({ user: userId, items: [] }));
}

// Send the cart to the browser, with the title and pictures of each product
async function sendCart(res: Response, userId?: string) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product", "title images");
  if (!cart) return res.json({ items: [] });
  const data = cart.toObject();
  // Forget lines whose product was deleted
  data.items = data.items.filter((item: { product: unknown }) => item.product);
  res.json(data);
}

// Get my cart
router.get("/", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    await sendCart(res, req.user?.id);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Add a product with the chosen options. The server calculates the price (the browser price is ignored).
router.post("/items", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const { productId, selectedOptions } = req.body;
    const assembly = req.body.assembly === true;
    const qty = req.body.qty === undefined ? 1 : req.body.qty;
    if (!isValidQty(qty)) return res.status(400).json({ error: "Quantity must be a whole number from 1 to 99" });
    if (!mongoose.isValidObjectId(productId)) return res.status(404).json({ error: "Product not found" });

    const product = await Product.findOne({ _id: productId, status: "approved" });
    if (!product) return res.status(404).json({ error: "Product not found" });

    let unitPrice: number;
    try {
      unitPrice = calcPrice(product, selectedOptions || {}, assembly);
    } catch (error) {
      return res.status(400).json({ error: (error as Error).message });
    }
    const options = pickOptions(product, selectedOptions);

    // Same product + same options + same assembly = same line, so only add to the quantity
    const cart = await getOrCreateCart(req.user?.id);
    const sameLine = cart.items.find(
      (item: { product: unknown; selectedOptions: unknown; assembly: boolean }) =>
        String(item.product) === String(product._id) &&
        JSON.stringify(item.selectedOptions) === JSON.stringify(options) &&
        item.assembly === assembly
    );
    if (sameLine) {
      sameLine.qty = Math.min(sameLine.qty + qty, 99);
      sameLine.unitPrice = unitPrice;
    } else {
      cart.items.push({ product: product._id, selectedOptions: options, assembly, unitPrice, qty });
    }
    await cart.save();
    await sendCart(res, req.user?.id);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Change the quantity of one line
router.put("/items/:itemId", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    if (!isValidQty(req.body.qty)) return res.status(400).json({ error: "Quantity must be a whole number from 1 to 99" });
    const cart = await getOrCreateCart(req.user?.id);
    const item = cart.items.id(String(req.params.itemId));
    if (!item) return res.status(404).json({ error: "Cart line not found" });
    item.qty = req.body.qty;
    await cart.save();
    await sendCart(res, req.user?.id);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Remove one line
router.delete("/items/:itemId", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const cart = await getOrCreateCart(req.user?.id);
    cart.items.pull(String(req.params.itemId));
    await cart.save();
    await sendCart(res, req.user?.id);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
