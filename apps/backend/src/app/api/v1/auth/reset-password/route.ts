import { NextRequest } from "next/server";
import { resetPasswordSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { bodySchema: resetPasswordSchema },
  async ({ body }) => {
    const res = await authService.resetPassword(body.token, body.newPassword);
    return ok(res, "تم إعادة تعيين كلمة المرور بنجاح، يمكنك تسجيل الدخول الآن");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
