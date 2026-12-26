import mongoose from "mongoose";

export const ORDER_STATUSES = [
  "Order Placed",
  "Order Confirmed",
  "Packed",
  "Shipped",
  "Out for Delivery",
  "Delivered",
  "Cancelled",
];

const trackingSchema = new mongoose.Schema(
  {
    status: { type: String, enum: ORDER_STATUSES, required: true },
    description: { type: String, required: true, trim: true, maxlength: 300 },
    updatedBy: {
      type: String,
      enum: ["Admin", "System", "Customer"],
      required: true,
    },
    updatedById: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    date: { type: Date, default: Date.now },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        image: { type: String, default: "" },
      },
    ],
    address: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    totalAmount: { type: Number, required: true },
    paymentMethod: { type: String, default: "COD" },
    paymentStatus: {
      type: String,
      enum: ["Pending", "Paid"],
      default: "Pending",
    },
    // "Pending" purane orders ke liye rakha hai, naye orders "Order Placed" se shuru hote hain
    orderStatus: {
      type: String,
      enum: [...ORDER_STATUSES, "Pending"],
      default: "Order Placed",
    },
    cancelledAt: { type: Date, default: null },
    cancelledBy: { type: String, enum: ["Customer", "Admin"], default: null },
    stockRestored: { type: Boolean, default: false },
    trackingHistory: {type: [trackingSchema], default: []},
  },
  { timestamps: true }
);

orderSchema.index({ createdAt: -1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });
orderSchema.index({ user: 1 });
const Order = mongoose.model("Order", orderSchema);

export default Order;