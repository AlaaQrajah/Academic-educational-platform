import { updateCouponSchema } from "@repo/shared";
import { couponService } from "@/services/coupon.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: couponService as never,
  updateSchema: updateCouponSchema,
  resource: "coupons",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
