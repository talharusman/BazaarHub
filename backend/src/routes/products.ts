import { Router, Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import Product from "../models/Product";
import User from "../models/User";
import { requireAuth, requireRole, AuthRequest } from "../middleware/auth";
import { connectDB } from "../db";
import { ProductData } from "../types";
import { lowestPrice } from "../utils/price";

const router = Router();

// Keep uploaded files in memory (never on disk, because Vercel has no disk)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 4 * 1024 * 1024 }, // Vercel refuses requests over about 4.5MB
  fileFilter: (req, file, cb) => cb(null, file.mimetype.startsWith("image/")),
});

// Read up to 8 files from the "images" field. Send a clear error if multer fails.
function receiveImages(req: Request, res: Response, next: NextFunction) {
  upload.array("images", 8)(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message });
    next();
  });
}

// Send one image to Cloudinary and return its public URL
function uploadToCloudinary(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: "bazaarhub" }, (error, result) => {
      if (error || !result) return reject(error || new Error("Upload failed"));
      resolve(result.secure_url);
    });
    stream.end(buffer);
  });
}

// Check the product form data. Returns an error message, or null if all is fine.
function checkProduct(b: ProductData): string | null {
  if (!b.title || !String(b.title).trim()) return "Title is required";
  if (typeof b.basePrice !== "number" || b.basePrice < 0) return "Base price must be a number";
  if (typeof b.compareAtPrice !== "number" || b.compareAtPrice < 0) return "Compare-at price must be a number";
  if (!Array.isArray(b.images) || b.images.length > 8) return "A product can have at most 8 images";

  for (const group of b.optionGroups || []) {
    if (!group.name || !String(group.name).trim()) return "Every option group needs a name";
    if (group.type !== "swatch" && group.type !== "select") return "Option group type must be swatch or select";
    for (const value of group.values || []) {
      if (!value.label || !String(value.label).trim()) return `Every value in "${group.name}" needs a label`;
      if (typeof value.priceDelta !== "number") return `Price extra of "${value.label}" must be a number`;
    }
  }
  for (const addon of b.addons || []) {
    if (!addon.name || !String(addon.name).trim()) return "Every add-on needs a name";
    if (typeof addon.price !== "number" || addon.price < 0) return `Price of "${addon.name}" must be a number`;
  }
  return null;
}

// Copy only the allowed fields from the request (so a seller cannot set status or seller)
function pickProduct(b: ProductData): ProductData {
  return {
    title: b.title.trim(),
    description: b.description || "",
    basePrice: b.basePrice,
    compareAtPrice: b.compareAtPrice,
    category: b.category || "",
    images: b.images || [],
    optionGroups: (b.optionGroups || []).map((g) => ({
      name: g.name.trim(),
      type: g.type,
      values: (g.values || []).map((v) => ({
        label: v.label.trim(),
        priceDelta: v.priceDelta,
        hex: v.hex || "",
        imageUrl: v.imageUrl || "",
      })),
    })),
    addons: (b.addons || []).map((a) => ({ name: a.name.trim(), price: a.price })),
  };
}

// Sellers can only sell after an admin approved them
async function isSellerApproved(userId?: string): Promise<boolean> {
  const user = await User.findById(userId);
  return !!user && user.approved;
}

// Upload images to Cloudinary (seller only). Returns the list of URLs.
router.post("/upload", requireAuth, requireRole("seller"), receiveImages, async (req: AuthRequest, res: Response) => {
  try {
    const files = (req.files as Express.Multer.File[]) || [];
    if (files.length === 0) return res.status(400).json({ error: "Please choose at least one image" });
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(500).json({ error: "Image upload is not set up (Cloudinary keys are missing)" });
    }
    // Read the keys here, because the .env file is loaded after the imports
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    const urls = await Promise.all(files.map((file) => uploadToCloudinary(file.buffer)));
    res.json({ urls });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Image upload failed" });
  }
});

// List the products of the logged-in seller
router.get("/mine", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const products = await Product.find({ seller: req.user?.id }).sort({ _id: -1 });
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Get one product of the logged-in seller (used by the edit form)
router.get("/mine/:id", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Product not found" });
    const product = await Product.findOne({ _id: id, seller: req.user?.id });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Make a search text safe to use inside a regular expression
function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// PUBLIC: the values for the filter dropdowns, taken from the approved products
router.get("/filters", async (req: Request, res: Response) => {
  try {
    await connectDB();
    const products = await Product.find({ status: "approved" });
    const categories = new Set<string>();
    const colours = new Set<string>();
    const sizes = new Set<string>();

    for (const product of products) {
      if (product.category) categories.add(product.category);
      for (const group of product.optionGroups) {
        // Colours are the swatch group. Sizes are the group called "Size".
        if (group.type === "swatch") group.values.forEach((v: { label: string }) => colours.add(v.label));
        if (/^size$/i.test(group.name)) group.values.forEach((v: { label: string }) => sizes.add(v.label));
      }
    }
    res.json({ categories: [...categories].sort(), colours: [...colours].sort(), sizes: [...sizes] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// PUBLIC: list approved products. Optional filters: q, category, colour, size, minPrice, maxPrice
router.get("/", async (req: Request, res: Response) => {
  try {
    await connectDB();
    const { q, category, colour, size, minPrice, maxPrice } = req.query;
    const filter: Record<string, unknown> = { status: "approved" };

    if (typeof q === "string" && q.trim()) filter.title = new RegExp(escapeRegex(q.trim()), "i");
    if (typeof category === "string" && category) filter.category = category;

    // Colour and size are looked up inside the option groups
    const groupFilters: object[] = [];
    if (typeof colour === "string" && colour) {
      groupFilters.push({ optionGroups: { $elemMatch: { type: "swatch", "values.label": colour } } });
    }
    if (typeof size === "string" && size) {
      groupFilters.push({ optionGroups: { $elemMatch: { name: /^size$/i, "values.label": size } } });
    }
    if (groupFilters.length > 0) filter.$and = groupFilters;

    const products = await Product.find(filter).sort({ _id: -1 });

    // Add the "from" price to each product, then apply the price range
    let list = products.map((p) => ({ ...p.toObject(), fromPrice: lowestPrice(p) }));
    if (typeof minPrice === "string" && minPrice !== "" && !isNaN(Number(minPrice))) {
      list = list.filter((p) => p.fromPrice >= Number(minPrice));
    }
    if (typeof maxPrice === "string" && maxPrice !== "" && !isNaN(Number(maxPrice))) {
      list = list.filter((p) => p.fromPrice <= Number(maxPrice));
    }
    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// PUBLIC: get one approved product (the product page)
router.get("/:id", async (req: Request, res: Response) => {
  try {
    await connectDB();
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Product not found" });
    const product = await Product.findOne({ _id: id, status: "approved" });
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Create a product. It starts as "pending" until an admin approves it.
router.post("/", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    if (!(await isSellerApproved(req.user?.id))) {
      return res.status(403).json({ error: "Your seller account is not approved yet" });
    }
    const message = checkProduct(req.body);
    if (message) return res.status(400).json({ error: message });

    const product = await Product.create({ ...pickProduct(req.body), seller: req.user?.id, status: "pending" });
    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

// Edit a product. A seller can only edit their own products.
router.put("/:id", requireAuth, requireRole("seller"), async (req: AuthRequest, res: Response) => {
  try {
    await connectDB();
    if (!(await isSellerApproved(req.user?.id))) {
      return res.status(403).json({ error: "Your seller account is not approved yet" });
    }
    const id = String(req.params.id);
    if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: "Product not found" });
    const message = checkProduct(req.body);
    if (message) return res.status(400).json({ error: message });

    const product = await Product.findOneAndUpdate(
      { _id: id, seller: req.user?.id },
      pickProduct(req.body),
      { new: true }
    );
    if (!product) return res.status(404).json({ error: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
