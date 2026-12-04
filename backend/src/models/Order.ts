import mongoose from "mongoose";

// One line of an order. Title and options are copied, so later edits of the product do not change old orders.
// minimize: false keeps an empty {} (a product with no options). By default Mongoose removes it.
const itemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
  title: { type: String, required: true },
  selectedOptions: { type: mongoose.Schema.Types.Mixed, default: {} },
  assembly: { type: Boolean, default: false },
  unitPrice: { type: Number, required: true },
  qty: { type: Number, required: true, min: 1 },
}, { minimize: false });

// One order belongs to one buyer and one seller
const orderSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [itemSchema],
    total: { type: Number, required: true },
    status: { type: String, enum: ["New", "Confirmed", "Shipped", "Delivered"], default: "New" },
    // Where to send the order (the seller needs it)
    shippingAddress: {
      fullName: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      postcode: { type: String, required: true },
      phone: { type: String, default: "" },
    },
  },
  { timestamps: true, minimize: false } // adds createdAt and updatedAt
);

// Reuse the model if it already exists (needed when the code reloads)
const Order = mongoose.models.Order || mongoose.model("Order", orderSchema);
export default Order;
