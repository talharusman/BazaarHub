import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "./db";
import User from "./models/User";

dotenv.config();

// Create the 3 test accounts (run with: npm run seed)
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
  await mongoose.disconnect();
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
