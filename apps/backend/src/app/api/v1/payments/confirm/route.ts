import { NextRequest } from "next/server";
import { z } from "zod";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { paymentService } from "@/services/payment.service";
import { ok } from "@/utils/api-response";

const confirmBodySchema = z.object({
  orderId: z.string().min(1),
  reference: z.string().optional().default(""),
  outcome: z.enum(["paid", "failed"]).default("paid"),
});

export const POST = withHandler(
  { auth: true, bodySchema: confirmBodySchema },
  async ({ body, user }) => {
    const updated = await paymentService.confirmPayment(
      body.orderId,
      body.reference,
      body.outcome,
      user
    );
    return ok(
      updated,
      body.outcome === "paid" ? "تم تأكيد عملية الدفع بنجاح" : "تم تسجيل فشل الدفع"
    );
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
