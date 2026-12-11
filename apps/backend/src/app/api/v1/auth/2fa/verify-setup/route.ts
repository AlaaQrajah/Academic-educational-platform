import { NextRequest } from "next/server";
import { verifyTwoFactorSetupSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { auth: true, bodySchema: verifyTwoFactorSetupSchema },
  async ({ user, body }) => {
    const result = await authService.verifyTwoFactorSetup(user!.sub, body.code);
    return ok(result, "تم تفعيل المصادقة الثنائية بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
