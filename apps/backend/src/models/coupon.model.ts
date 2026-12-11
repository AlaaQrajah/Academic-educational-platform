import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { COUPON_TYPES, type CouponType } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface ICoupon extends Document {
  code: string;
  description: string;
  type: CouponType;
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    description: { type: String, default: "" },
    type: { type: String, enum: COUPON_TYPES, default: "percentage" },
    value: { type: Number, required: true, min: 0.1 },
    minOrderAmount: { type: Number, default: 0, min: 0 },
    maxDiscount: { type: Number, default: 0, min: 0 },
    usageLimit: { type: Number, default: 0, min: 0 },
    usedCount: { type: Number, default: 0, min: 0 },
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

couponSchema.index({ code: "text", description: "text" });
applyBasePlugins(couponSchema);

export const CouponModel =
  (mongoose.models.Coupon as PaginateModel<ICoupon>) ||
  mongoose.model<ICoupon, PaginateModel<ICoupon>>("Coupon", couponSchema);
