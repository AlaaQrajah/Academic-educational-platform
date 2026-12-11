import { NextRequest } from "next/server";
import { disableTwoFactorSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { auth: true, bodySchema: disableTwoFactorSchema },
  async ({ user, body }) => {
    const result = await authService.disableTwoFactor(user!.sub, body.password);
    return ok(result, "تم تعطيل المصادقة الثنائية");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
