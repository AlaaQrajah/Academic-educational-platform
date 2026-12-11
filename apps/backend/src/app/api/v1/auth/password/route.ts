import { NextRequest } from "next/server";
import { changePasswordSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  { auth: true, bodySchema: changePasswordSchema },
  async ({ user, body }) => {
    await authService.changePassword(user!.sub, body);
    return ok({ changed: true }, "تم تغيير كلمة المرور بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
