import { Router, Response } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart";
import Order from "../models/Order";
import Product from "../models/Product";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";
import { connectDB } from "../db";
import { calcPrice } from "../utils/price";
import { OrderStatus, SelectedOptions, ShippingAddress } from "../types";

const router = Router();

const statuses: OrderStatus[] = ["New", "Confirmed", "Shipped", "Delivered"];

// One line of a new order (title and options are copied from the product)
type NewLine = {
  product: string;
  title: string;
  selectedOptions: SelectedOptions;
  assembly: boolean;
  unitPrice: number;
  qty: number;
};

// Fake checkout: turn the chosen cart lines into orders (one order per seller). No payment.
// Body: { shippingAddress, itemIds }. Without itemIds, the whole cart is ordered.
router.post("/", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();

    // Check the address
    const a = req.body.shippingAddress as ShippingAddress | undefined;
    if (!a || !a.fullName?.trim() || !a.address?.trim() || !a.city?.trim() || !a.postcode?.trim()) {
      return res.status(400).json({ error: "Please fill in your name, address, city and postcode" });
    }
    const shippingAddress = {
      fullName: a.fullName.trim(),
      address: a.address.trim(),
      city: a.city.trim(),
      postcode: a.postcode.trim(),
      phone: (a.phone || "").trim(),
    };

    const cart = await Cart.findOne({ user: req.user?.id });
    if (!cart || cart.items.length === 0) return res.status(400).json({ error: "Your basket is empty" });

    // Which cart lines the buyer ticked
    const itemIds: unknown = req.body.itemIds;
    const chosen = Array.isArray(itemIds)
      ? cart.items.filter((item: { _id: unknown }) => itemIds.includes(String(item._id)))
      : [...cart.items];
    if (chosen.length === 0) return res.status(400).json({ error: "Please choose at least one product" });

    // Calculate every price again on the server, and group the lines by seller
    const linesBySeller: Record<string, NewLine[]> = {};
    for (const item of chosen) {
      const product = await Product.findOne({ _id: item.product, status: "approved" });
      if (!product) return res.status(400).json({ error: "A product in your basket is not available any more" });

      let unitPrice: number;
      try {
        unitPrice = calcPrice(product, item.selectedOptions, item.assembly);
      } catch (error) {
        return res.status(400).json({ error: `"${product.title}" has changed. Please remove it and add it again.` });
      }

      const sellerId = String(product.seller);
      if (!linesBySeller[sellerId]) linesBySeller[sellerId] = [];
      linesBySeller[sellerId].push({
        product: String(product._id),
        title: product.title,
        selectedOptions: item.selectedOptions,
        assembly: item.assembly,
        unitPrice,
        qty: item.qty,
      });
    }

    // One order per seller
    const orders = [];
    for (const sellerId of Object.keys(linesBySeller)) {
      const lines = linesBySeller[sellerId];
      const total = lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
      const order = await Order.create({
        buyer: req.user?.id,
        seller: sellerId,
        items: lines,
        total: Math.round(total * 100) / 100,
        status: "New",
        shippingAddress,
      });
      orders.push(order);
    }

    // Remove only the ordered lines. The others stay in the basket.
    for (const item of chosen) cart.items.pull(item._id);
    await cart.save();
    res.status(201).json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// The orders of the logged-in buyer (newest first)
router.get("/mine", requireAuth, requireRole("buyer"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    // populate adds the product pictures, so the page can show a photo on each line
    res.json(await Order.find({ buyer: req.user?.id }).sort({ createdAt: -1 }).populate("items.product", "images"));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// The incoming orders of the logged-in seller (newest first)
router.get("/seller", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    res.json(await Order.find({ seller: req.user?.id }).sort({ createdAt: -1 }).populate("items.product", "images"));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// The seller changes the status of one of their own orders
router.put("/:id/status", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const id = String(req.params.id);
    if (!statuses.includes(req.body.status)) return res.status(400).json({ error: "Wrong status" });
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Order not found" });

    const order = await Order.findOneAndUpdate({ _id: id, seller: req.user?.id }, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
