import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { applyBasePlugins } from "./plugins";

export interface IProduct extends Document {
  name: string;
  sku: string;
  categoryId: mongoose.Types.ObjectId;
  price: number;
  discountPercent: number;
  stock: number;
  lowStockThreshold: number;
  image: string;
  description: string;
  isAvailable: boolean;
  finalPrice: number;
  isLowStock: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true },
    sku: { type: String, required: true, unique: true, uppercase: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    discountPercent: { type: Number, default: 0, min: 0, max: 95 },
    stock: { type: Number, default: 0, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 1 },
    image: { type: String, default: "" },
    description: { type: String, default: "" },
    isAvailable: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

productSchema.virtual("finalPrice").get(function () {
  return Number((this.price * (1 - (this.discountPercent || 0) / 100)).toFixed(2));
});

productSchema.virtual("isLowStock").get(function () {
  return this.stock <= this.lowStockThreshold;
});

productSchema.index({ name: "text", sku: "text" });
applyBasePlugins(productSchema);

export const ProductModel =
  (mongoose.models.Product as PaginateModel<IProduct>) ||
  mongoose.model<IProduct, PaginateModel<IProduct>>("Product", productSchema);
