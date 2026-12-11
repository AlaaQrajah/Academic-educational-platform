import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type OrderItemInput,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
} from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface IOrder extends Document {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: OrderItemInput[];
  subtotalAmount: number;
  discountAmount: number;
  couponCode: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReference: string;
  status: OrderStatus;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSubSchema = new Schema<OrderItemInput>(
  {
    itemType: { type: String, enum: ["product", "book", "course"], required: true },
    itemId: { type: String, default: "" },
    title: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true, trim: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, lowercase: true, trim: true },
    customerPhone: { type: String, required: true, trim: true },
    shippingAddress: { type: String, required: true, trim: true },
    items: { type: [orderItemSubSchema], required: true },
    subtotalAmount: { type: Number, default: 0, min: 0 },
    discountAmount: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: "", uppercase: true, trim: true },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, default: "card" },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, default: "pending" },
    paymentReference: { type: String, default: "", trim: true },
    status: { type: String, enum: ORDER_STATUSES, default: "pending", index: true },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

orderSchema.index({ orderNumber: "text", customerName: "text", customerEmail: "text" });
orderSchema.index({ createdAt: -1 });
applyBasePlugins(orderSchema);

export const OrderModel =
  (mongoose.models.Order as PaginateModel<IOrder>) ||
  mongoose.model<IOrder, PaginateModel<IOrder>>("Order", orderSchema);
