import path from "path";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { connectDB } from "./db";
import User from "./models/User";
import Product from "./models/Product";
import Cart from "./models/Cart";
import Order from "./models/Order";
import { calcPrice } from "./utils/price";
import { OptionGroup, OptionValue, ProductData, SelectedOptions } from "./types";

// Fill the database with demo data. WARNING: it deletes all users, products, carts and orders first.
// Run with:  npm run seed -- --reset "C:/path/to/photo/folder"
// Without a folder, grey/coloured placeholder pictures are used.

dotenv.config();

const PASSWORD = "password123";

// The photo files of each product (the first one is the main picture)
const PHOTOS = {
  prague: ["bedA 1.png", "bedA2.png", "bedA 3.png", "bedA 4.png"],
  frame: ["bedB 1.webp", "bed B 2.png", "bed B 3.png"],
  brown: ["bed C1.webp", "bed c 2.png", "bed c 3.png", "bed c4.png"],
  drawers: ["Drawers A1.webp", "Drawers A 2.png"],
};

// A coloured placeholder picture
function placeholder(hex: string, text: string): string {
  return `https://placehold.co/800x800/${hex}/333333?text=${text.replace(/ /g, "+")}`;
}

// Upload one product's photos to Cloudinary. The fixed name means running again does not make copies.
async function uploadPhotos(folder: string | undefined, key: string, files: string[]): Promise<string[]> {
  if (!folder) return files.map((_, i) => placeholder("E6DACB", `${key} ${i + 1}`));
  const urls: string[] = [];
  for (let i = 0; i < files.length; i++) {
    const result = await cloudinary.uploader.upload(path.join(folder, files[i]), {
      public_id: `bazaarhub/demo/${key}-${i + 1}`,
      overwrite: true,
    });
    urls.push(result.secure_url);
  }
  return urls;
}

// A close-up cut from a Cloudinary photo (the Prague bed needs at least 5 pictures)
function closeUp(url: string): string {
  if (!url.includes("/upload/")) return placeholder("C9BA88", "close up");
  return url.replace("/upload/", "/upload/c_crop,g_south_west,w_700,h_700/");
}

// The colour shown in the real photos: no image of its own, so the photos are shown
function photoColour(label: string, hex: string): OptionValue {
  return { label, priceDelta: 0, hex: `#${hex}`, imageUrl: "" };
}

// Another colour: its picture is a placeholder tinted with the colour
function colour(label: string, hex: string): OptionValue {
  return { label, priceDelta: 0, hex: `#${hex}`, imageUrl: placeholder(hex, label) };
}

// One normal choice (size, storage...) with its extra price
function choice(label: string, priceDelta: number): OptionValue {
  return { label, priceDelta, hex: "", imageUrl: "" };
}

// The colour swatches of a product
function colourGroup(values: OptionValue[]): OptionGroup {
  return { name: "Colour", type: "swatch", values };
}

// A drop-down option group
function selectGroup(name: string, values: OptionValue[]): OptionGroup {
  return { name, type: "select", values };
}

// The Prague bed, exactly as given in the brief
function pragueBed(photos: string[]): ProductData {
  return {
    title: "Prague Divan Bed - Cream Naples",
    description:
      "A stylish divan bed with a deep padded headboard option and a choice of fabrics. " +
      "Pick your colour, size, storage and base to build the bed you need.",
    basePrice: 269.99,
    compareAtPrice: 539.98,
    category: "Furniture > Divan Beds",
    images: [...photos, closeUp(photos[0])],
    optionGroups: [
      colourGroup([
        photoColour("Cream Naples", "F5E6C8"),
        colour("Grey Naples", "9CA3AF"),
        colour("Black Naples", "1F1F1F"),
        colour("Silver Crushed Velvet", "C0C0C8"),
        colour("Teal Plush Velvet", "2A7F86"),
        colour("Steel Plush Velvet", "5B7083"),
        colour("Mink Chenille", "8B7765"),
        colour("Charcoal Chenille", "3A3D40"),
      ]),
      selectGroup("Size", [
        choice("Small Single 2FT6", 90),
        choice("Single 3FT", 95),
        choice("Small Double 4FT", 100),
        choice("Double 4FT6", 110),
        choice("King 5FT", 125),
        choice("Super King 6FT", 150),
      ]),
      selectGroup("Storage", [
        choice("No Storage", 0),
        choice("2 Drawers Left Side", 50),
        choice("2 Drawers Right Side", 45),
        choice("2 Drawers Foot End", 155),
        choice("4 Drawers", 210),
      ]),
      selectGroup("Headboard", [choice('FREE 26" Headboard', 0), choice('54" Floor Standing Headboard', 10)]),
      selectGroup("Base", [
        choice("Standard Base (holds 50 stone)", 0),
        choice("Reinforced Base (holds 100 stone)", 25),
      ]),
    ],
    addons: [{ name: "Professional Assembly", price: 39.99 }],
  };
}

// Cream upholstered bed frame with a footboard
function bedFrame(photos: string[]): ProductData {
  return {
    title: "Panelled Wingback Bed Frame - Cream Velvet",
    description:
      "An upholstered bed frame with a winged, panelled headboard and matching footboard. " +
      "Choose your colour and size.",
    basePrice: 329.99,
    compareAtPrice: 549.99,
    category: "Furniture > Bed Frames",
    images: photos,
    optionGroups: [
      colourGroup([
        photoColour("Cream Velvet", "E8E0D4"),
        colour("Silver Velvet", "C0C0C8"),
        colour("Charcoal Velvet", "3A3D40"),
      ]),
      selectGroup("Size", [choice("Double 4FT6", 0), choice("King 5FT", 40), choice("Super King 6FT", 90)]),
    ],
    addons: [{ name: "Professional Assembly", price: 39.99 }],
  };
}

// Brown divan bed with drawers
function brownDivan(photos: string[]): ProductData {
  return {
    title: "Striped Headboard Divan Bed - Chocolate Brown",
    description:
      "A divan bed in a soft brown fabric with a tall striped headboard. " +
      "Choose your colour, size and storage drawers.",
    basePrice: 299.99,
    compareAtPrice: 499.99,
    category: "Furniture > Divan Beds",
    images: photos,
    optionGroups: [
      colourGroup([
        photoColour("Chocolate Brown", "5A3E22"),
        colour("Mink Chenille", "8B7765"),
        colour("Charcoal Chenille", "3A3D40"),
      ]),
      selectGroup("Size", [choice("Single 3FT", 0), choice("Double 4FT6", 40), choice("King 5FT", 70)]),
      selectGroup("Storage", [choice("No Storage", 0), choice("2 Drawers Foot End", 120), choice("4 Drawers", 180)]),
    ],
    addons: [{ name: "Professional Assembly", price: 39.99 }],
  };
}

// Wooden chest of drawers: a simple product with no option groups
function chestOfDrawers(photos: string[]): ProductData {
  return {
    title: "Fluted Six Drawer Chest - Natural Oak Finish",
    description:
      "A wide chest with six fluted drawers and angled legs in a warm oak finish. " +
      "A simple way to add storage to a bedroom or hallway.",
    basePrice: 249.99,
    compareAtPrice: 399.99,
    category: "Furniture > Chest of Drawers",
    images: photos,
    optionGroups: [],
    addons: [{ name: "Professional Assembly", price: 29.99 }],
  };
}

// Create one test account (all accounts use the same demo password and are approved)
function createUser(name: string, email: string, role: string, passwordHash: string) {
  return User.create({ name, email, role, passwordHash, approved: true });
}

// Save a product for a seller, already approved so buyers can see it
function createProduct(data: ProductData, sellerId: mongoose.Types.ObjectId) {
  return Product.create({ ...data, seller: sellerId, status: "approved" });
}

// One cart or order line. The price is calculated by the same function the server uses.
function line(product: ProductData & { _id: unknown }, selectedOptions: SelectedOptions, assembly: boolean) {
  return {
    product: product._id,
    title: product.title,
    selectedOptions,
    assembly,
    unitPrice: calcPrice(product, selectedOptions, assembly),
    qty: 1,
  };
}

// Upload the photos, empty the database, then create the demo data
async function seed() {
  const args = process.argv.slice(2);
  if (!args.includes("--reset")) {
    console.log('This DELETES all data. To go ahead: npm run seed -- --reset "path/to/photos"');
    return;
  }
  const folder = args.find((arg) => arg !== "--reset");

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  // Upload first: if a photo fails, nothing has been deleted yet
  const praguePhotos = await uploadPhotos(folder, "prague", PHOTOS.prague);
  const framePhotos = await uploadPhotos(folder, "frame", PHOTOS.frame);
  const brownPhotos = await uploadPhotos(folder, "brown", PHOTOS.brown);
  const drawersPhotos = await uploadPhotos(folder, "drawers", PHOTOS.drawers);

  await connectDB();
  await Promise.all([User.deleteMany({}), Product.deleteMany({}), Cart.deleteMany({}), Order.deleteMany({})]);

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const buyer = await createUser("Demo Buyer", "buyer@bazaarhub.test", "buyer", passwordHash);
  await createUser("Demo Admin", "admin@bazaarhub.test", "admin", passwordHash);
  const seller1 = await createUser("Demo Seller", "seller@bazaarhub.test", "seller", passwordHash);
  const seller2 = await createUser("Oak and Linen", "seller2@bazaarhub.test", "seller", passwordHash);

  const prague = await createProduct(pragueBed(praguePhotos), seller1._id);
  await createProduct(chestOfDrawers(drawersPhotos), seller1._id);
  await createProduct(bedFrame(framePhotos), seller2._id);
  const brown = await createProduct(brownDivan(brownPhotos), seller2._id);

  // Basket: two products from two different sellers (shows the split into two orders at checkout)
  const pragueChoice = {
    Colour: "Cream Naples",
    Size: "Double 4FT6",
    Storage: "4 Drawers",
    Headboard: '54" Floor Standing Headboard',
    Base: "Reinforced Base (holds 100 stone)",
  };
  const brownChoice = { Colour: "Chocolate Brown", Size: "Double 4FT6", Storage: "No Storage" };
  await Cart.create({ user: buyer._id, items: [line(prague, pragueChoice, true), line(brown, brownChoice, false)] });

  // My orders: one new order for Demo Seller, with a different combination of the Prague bed
  const orderLine = line(
    prague,
    { ...pragueChoice, Size: "King 5FT", Storage: "2 Drawers Foot End", Headboard: 'FREE 26" Headboard' },
    false
  );
  await Order.create({
    buyer: buyer._id,
    seller: seller1._id,
    items: [orderLine],
    total: orderLine.unitPrice,
    status: "New",
    shippingAddress: { fullName: "Demo Buyer", address: "1 Example Street", city: "London", postcode: "AB1 2CD", phone: "" },
  });

  console.log(`Done. 4 accounts (password "${PASSWORD}"), 4 products, 1 basket, 1 order.`);
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
