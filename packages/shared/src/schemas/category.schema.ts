import { z } from "zod";
import { CATEGORY_TYPES } from "../constants/index";

export const categorySchema = z.object({
  name: z.string().trim().min(2, "اسم التصنيف مطلوب").max(100),
  slug: z.string().trim().max(120).optional().default(""),
  type: z.enum(CATEGORY_TYPES).default("product"),
  icon: z.string().trim().default("Folder"),
  color: z.string().trim().default("#3b82f6"),
  description: z.string().trim().max(500).optional().default(""),
  isActive: z.boolean().default(true),
});

export const createCategorySchema = categorySchema;
export const updateCategorySchema = categorySchema.partial();

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;

export interface CategoryDTO {
  id: string;
  name: string;
  slug: string;
  type: (typeof CATEGORY_TYPES)[number];
  icon: string;
  color: string;
  description: string;
  itemsCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
