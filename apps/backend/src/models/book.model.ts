import mongoose, { Schema, type Document, type PaginateModel } from "mongoose";
import { BOOK_FORMATS, type BookFormat } from "@repo/shared";
import { applyBasePlugins } from "./plugins";

export interface IBook extends Document {
  title: string;
  author: string;
  isbn: string;
  categoryId: mongoose.Types.ObjectId;
  price: number;
  stock: number;
  format: BookFormat;
  coverImage: string;
  previewUrl: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookSchema = new Schema<IBook>(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, unique: true, trim: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    price: { type: Number, required: true, min: 0 },
    stock: { type: Number, default: 0, min: 0 },
    format: { type: String, enum: BOOK_FORMATS, default: "both" },
    coverImage: { type: String, default: "" },
    previewUrl: { type: String, default: "" },
    description: { type: String, default: "" },
  },
  { timestamps: true }
);

bookSchema.index({ title: "text", author: "text", isbn: "text" });
applyBasePlugins(bookSchema);

export const BookModel =
  (mongoose.models.Book as PaginateModel<IBook>) ||
  mongoose.model<IBook, PaginateModel<IBook>>("Book", bookSchema);
