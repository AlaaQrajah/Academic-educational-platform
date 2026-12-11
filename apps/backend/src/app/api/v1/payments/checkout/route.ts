import { NextRequest } from "next/server";
import { z } from "zod";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { paymentService } from "@/services/payment.service";
import { ok } from "@/utils/api-response";

const checkoutBodySchema = z.object({
  orderId: z.string().min(1, "معرف الطلب مطلوب"),
});

export const POST = withHandler(
  { auth: true, bodySchema: checkoutBodySchema },
  async ({ req, body, user }) => {
    const origin = req.headers.get("origin") ?? undefined;
    const session = await paymentService.createCheckoutSession(
      body.orderId,
      user!,
      origin
    );
    return ok(session, "تم إنشاء جلسة الدفع");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
