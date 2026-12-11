import { z } from "zod";
import { COUPON_TYPES } from "../constants/index";

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, "رمز الكوبون يجب أن يكون 3 أحرف على الأقل")
    .max(30)
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().max(250).optional().default(""),
  type: z.enum(COUPON_TYPES).default("percentage"),
  value: z.coerce.number().min(0.1, "قيمة الخصم مطلوبة"),
  minOrderAmount: z.coerce.number().min(0).default(0),
  maxDiscount: z.coerce.number().min(0).default(0),
  usageLimit: z.coerce.number().int().min(0).default(0),
  usedCount: z.coerce.number().int().min(0).default(0),
  expiresAt: z.string().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const createCouponSchema = couponSchema;
export const updateCouponSchema = couponSchema.partial();

export const validateCouponSchema = z.object({
  code: z.string().trim().min(2, "أدخل رمز الكوبون"),
  subtotal: z.coerce.number().min(0),
});

export type CreateCouponInput = z.infer<typeof createCouponSchema>;
export type UpdateCouponInput = z.infer<typeof updateCouponSchema>;
export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;

export interface CouponDTO {
  id: string;
  code: string;
  description: string;
  type: (typeof COUPON_TYPES)[number];
  value: number;
  minOrderAmount: number;
  maxDiscount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CouponValidationResultDTO {
  valid: boolean;
  code: string;
  type: (typeof COUPON_TYPES)[number];
  value: number;
  discountAmount: number;
  finalTotal: number;
  message: string;
}
