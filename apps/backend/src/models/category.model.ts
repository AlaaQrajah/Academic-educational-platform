import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { CATEGORY_TYPES, type CategoryType } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface ICategory extends Document {
  name: string;
  slug: string;
  type: CategoryType;
  icon: string;
  color: string;
  description: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: { type: String, enum: CATEGORY_TYPES, default: "product", index: true },
    icon: { type: String, default: "Folder" },
    color: { type: String, default: "#3b82f6" },
    description: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

categorySchema.index({ name: "text", description: "text" });
applyBasePlugins(categorySchema);

export const CategoryModel =
  (mongoose.models.Category as PaginateModel<ICategory>) ||
  mongoose.model<ICategory, PaginateModel<ICategory>>("Category", categorySchema);
