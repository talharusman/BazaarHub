import mongoose from "mongoose";

// Keep the connection between calls, so serverless does not reconnect every time
let connectionPromise: Promise<typeof mongoose> | null = null;

// Connect to MongoDB once and reuse the same connection afterwards
export async function connectDB(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is missing");

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri);
    // If connecting fails, forget it so the next request can try again
    connectionPromise.catch(() => {
      connectionPromise = null;
    });
  }
  return connectionPromise;
}
