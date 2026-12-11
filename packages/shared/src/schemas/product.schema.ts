import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(2, "اسم المنتج مطلوب").max(150),
  sku: z.string().trim().min(2, "رمز SKU مطلوب").max(50),
  categoryId: z.string().min(1, "يرجى اختيار التصنيف"),
  price: z.coerce.number().min(0, "السعر غير صالح"),
  discountPercent: z.coerce.number().min(0).max(95).default(0),
  stock: z.coerce.number().int().min(0).default(0),
  lowStockThreshold: z.coerce.number().int().min(1).default(5),
  image: z.string().optional().default(""),
  description: z.string().trim().max(1500).optional().default(""),
  isAvailable: z.boolean().default(true),
});

export const createProductSchema = productSchema;
export const updateProductSchema = productSchema.partial();

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

export interface ProductDTO {
  id: string;
  name: string;
  sku: string;
  categoryId: string;
  categoryName?: string;
  price: number;
  discountPercent: number;
  finalPrice: number;
  stock: number;
  lowStockThreshold: number;
  isLowStock: boolean;
  image: string;
  description: string;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}
