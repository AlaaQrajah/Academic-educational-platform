import { NextRequest } from "next/server";
import { connectDB } from "@/config/db";
import { paymentService } from "@/services/payment.service";
import { AppError } from "@/utils/api-error";
import { fail, ok } from "@/utils/api-response";

export async function POST(req: NextRequest) {
  try {
    await connectDB();
    const rawBody = await req.text();
    const signature = req.headers.get("stripe-signature");
    const result = await paymentService.handleStripeWebhook(rawBody, signature);
    return ok(result);
  } catch (error) {
    if (error instanceof AppError) {
      return fail(error.message, error.statusCode, error.code);
    }
    return fail("فشل التحقق من Stripe Webhook", 400, "WEBHOOK_ERROR");
  }
}
