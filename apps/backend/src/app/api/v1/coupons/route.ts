import { createCouponSchema, paginationQuerySchema } from "@repo/shared";
import { z } from "zod";
import { couponService } from "@/services/coupon.service";
import { createCollectionHandlers } from "@/utils/create-crud-handlers";

const couponQuerySchema = paginationQuerySchema.extend({
  isActive: z.string().optional(),
});

const handlers = createCollectionHandlers({
  service: couponService as never,
  createSchema: createCouponSchema,
  querySchema: couponQuerySchema,
  resource: "coupons",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
