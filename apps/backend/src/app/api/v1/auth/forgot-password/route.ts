import { NextRequest } from "next/server";
import { forgotPasswordSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { bodySchema: forgotPasswordSchema },
  async ({ req, body }) => {
    const origin = req.headers.get("origin") || undefined;
    const res = await authService.forgotPassword(body.email, origin);
    return ok(res, "تم إرسال تعليمات استعادة كلمة المرور إذا كان البريد مسجلاً");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
