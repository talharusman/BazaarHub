import mongoose from "mongoose";

// One line of the cart. The price is saved here, but the server calculates it again at checkout.
const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  selectedOptions: { type: mongoose.Schema.Types.Mixed, default: {} },
  assembly: { type: Boolean, default: false },
  unitPrice: { type: Number, required: true },
  qty: { type: Number, default: 1, min: 1 },
});

// One cart per user
const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
  items: [itemSchema],
});

// Reuse the model if it already exists (needed when the code reloads)
const Cart = mongoose.models.Cart || mongoose.model("Cart", cartSchema);
export default Cart;
