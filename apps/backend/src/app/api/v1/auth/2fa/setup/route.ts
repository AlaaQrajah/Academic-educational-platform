import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler({ auth: true }, async ({ user }) => {
  const result = await authService.setupTwoFactor(user!.sub);
  return ok(result, "امسح رمز الاستجابة السريعة في تطبيق المصادقة ثم أكد الرمز");
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
