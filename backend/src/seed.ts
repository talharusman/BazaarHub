import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./db";
import User from "./models/User";
import Product from "./models/Product";
import { OptionValue, ProductData } from "./types";

dotenv.config();

// A grey/coloured placeholder picture (no real photos are used)
function placeholder(hex: string, text: string): string {
  return `https://placehold.co/800x800/${hex}/333333?text=${text.replace(/ /g, "+")}`;
}

// One colour swatch: the image is a placeholder tinted with the colour
function colour(label: string, hex: string): OptionValue {
  return { label, priceDelta: 0, hex: `#${hex}`, imageUrl: placeholder(hex, label) };
}

// One normal choice (size, storage...) with its extra price
function choice(label: string, priceDelta: number): OptionValue {
  return { label, priceDelta, hex: "", imageUrl: "" };
}

// The Prague bed, in the same structure the seller form creates
const pragueBed: ProductData = {
  title: "Prague Divan Bed - Cream Naples",
  description:
    "A stylish divan bed with a deep padded headboard option and a choice of fabrics. " +
    "Pick your colour, size, storage and base to build the bed you need.",
  basePrice: 269.99,
  compareAtPrice: 539.98,
  category: "Furniture > Divan Beds",
  images: [
    placeholder("F5E6C8", "Prague Divan Bed 1"),
    placeholder("EADBB8", "Prague Divan Bed 2"),
    placeholder("DFD0A8", "Prague Divan Bed 3"),
    placeholder("D4C598", "Prague Divan Bed 4"),
    placeholder("C9BA88", "Prague Divan Bed 5"),
  ],
  optionGroups: [
    {
      name: "Colour",
      type: "swatch",
      values: [
        colour("Cream Naples", "F5E6C8"),
        colour("Grey Naples", "9CA3AF"),
        colour("Black Naples", "1F1F1F"),
        colour("Silver Crushed Velvet", "C0C0C8"),
        colour("Teal Plush Velvet", "2A7F86"),
        colour("Steel Plush Velvet", "5B7083"),
        colour("Mink Chenille", "8B7765"),
        colour("Charcoal Chenille", "3A3D40"),
      ],
    },
    {
      name: "Size",
      type: "select",
      values: [
        choice("Small Single 2FT6", 90),
        choice("Single 3FT", 95),
        choice("Small Double 4FT", 100),
        choice("Double 4FT6", 110),
        choice("King 5FT", 125),
        choice("Super King 6FT", 150),
      ],
    },
    {
      name: "Storage",
      type: "select",
      values: [
        choice("No Storage", 0),
        choice("2 Drawers Left Side", 50),
        choice("2 Drawers Right Side", 45),
        choice("2 Drawers Foot End", 155),
        choice("4 Drawers", 210),
      ],
    },
    {
      name: "Headboard",
      type: "select",
      values: [choice('FREE 26" Headboard', 0), choice('54" Floor Standing Headboard', 10)],
    },
    {
      name: "Base",
      type: "select",
      values: [choice("Standard Base (holds 50 stone)", 0), choice("Reinforced Base (holds 100 stone)", 25)],
    },
  ],
  addons: [{ name: "Professional Assembly", price: 39.99 }],
};

// Create the 3 test accounts and the Prague bed (run with: npm run seed)
async function seed() {
  await connectDB();
  const passwordHash = await bcrypt.hash("password123", 10);

  const users = [
    { name: "Demo Buyer", email: "buyer@bazaarhub.test", role: "buyer" },
    { name: "Demo Seller", email: "seller@bazaarhub.test", role: "seller" },
    { name: "Demo Admin", email: "admin@bazaarhub.test", role: "admin" },
  ];

  for (const u of users) {
    // approved: true so the seeded seller can work right away
    await User.findOneAndUpdate({ email: u.email }, { ...u, passwordHash, approved: true }, { upsert: true });
    console.log(`Ready: ${u.email} (${u.role})`);
  }

  // The seeded bed belongs to "Demo Seller" and is already approved
  const seller = await User.findOne({ email: "seller@bazaarhub.test" });
  await Product.findOneAndUpdate(
    { title: pragueBed.title, seller: seller?._id },
    { ...pragueBed, seller: seller?._id, status: "approved" },
    { upsert: true }
  );
  console.log(`Ready: product "${pragueBed.title}"`);

  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
