import { NextRequest } from "next/server";
import { validateCouponSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { couponService } from "@/services/coupon.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { auth: true, bodySchema: validateCouponSchema },
  async ({ body }) => {
    const result = await couponService.validateCoupon(body.code, body.subtotal);
    return ok(result, result.message);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
