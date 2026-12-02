import mongoose from "mongoose";
import { ProductData, ProductStatus } from "../types";

// Shape of a product document in MongoDB
export type ProductDoc = ProductData & {
  seller: mongoose.Types.ObjectId;
  status: ProductStatus;
};

// One choice inside an option group (no own _id, to keep the data small)
const valueSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    priceDelta: { type: Number, default: 0 },
    hex: { type: String, default: "" },
    imageUrl: { type: String, default: "" },
  },
  { _id: false }
);

// A group of choices, like "Size"
const groupSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, enum: ["swatch", "select"], default: "select" },
    values: [valueSchema],
  },
  { _id: false }
);

// An optional extra, like "Professional Assembly"
const addonSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, default: 0 },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true },
  description: { type: String, default: "" },
  basePrice: { type: Number, required: true },
  compareAtPrice: { type: Number, default: 0 },
  category: { type: String, default: "" },
  images: [String],
  status: { type: String, enum: ["pending", "approved", "hidden"], default: "pending" },
  optionGroups: [groupSchema],
  addons: [addonSchema],
});

// Reuse the model if it already exists (needed when the code reloads)
const Product = mongoose.models.Product || mongoose.model("Product", productSchema);
export default Product;
