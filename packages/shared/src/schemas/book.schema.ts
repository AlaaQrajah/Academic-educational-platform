import { z } from "zod";
import { BOOK_FORMATS } from "../constants/index";

export const bookSchema = z.object({
  title: z.string().trim().min(2, "اسم الكتاب مطلوب").max(150),
  author: z.string().trim().min(2, "اسم المؤلف مطلوب").max(100),
  isbn: z.string().trim().min(5, "رقم ISBN مطلوب").max(40),
  categoryId: z.string().min(1, "يرجى اختيار التصنيف"),
  price: z.coerce.number().min(0, "السعر غير صالح"),
  stock: z.coerce.number().int().min(0).default(0),
  format: z.enum(BOOK_FORMATS).default("both"),
  coverImage: z.string().optional().default(""),
  previewUrl: z.string().trim().optional().default(""),
  description: z.string().trim().max(1500).optional().default(""),
});

export const createBookSchema = bookSchema;
export const updateBookSchema = bookSchema.partial();

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;

export interface BookDTO {
  id: string;
  title: string;
  author: string;
  isbn: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  stock: number;
  format: (typeof BOOK_FORMATS)[number];
  coverImage: string;
  previewUrl: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}
