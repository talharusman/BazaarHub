import express, { Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./db";
import authRoutes from "./routes/auth";
import productRoutes from "./routes/products";

dotenv.config();

const app = express();

// Allow the frontend to call this API, and read JSON bodies
app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

// Auth routes: /api/auth/signup, /login, /me
app.use("/api/auth", authRoutes);

// Product routes: seller create, edit, list, upload
app.use("/api/products", productRoutes);

// Health check: tells the frontend the API is alive and if the database is connected
app.get("/api/health", async (req: Request, res: Response) => {
  let dbConnected = false;
  try {
    await connectDB();
    dbConnected = mongoose.connection.readyState === 1;
  } catch (error) {
    console.error("Database connection failed:", error);
  }
  res.json({ status: "ok", app: "BazaarHub", database: dbConnected ? "connected" : "not connected" });
});

export default app;
