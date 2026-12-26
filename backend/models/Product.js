import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    originalPrice: { type: Number, default: 0 },
    fabric: { type: String, required: true },
    color: { type: String, required: true },
    occasion: {
      type: String,
      enum: ["wedding", "festival", "office", "party"],
      required: true,
    },
    images: [{ type: String }],
    stock: { type: Number, required: true, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ stock: 1 });
const Product = mongoose.model("Product", productSchema);

export default Product;