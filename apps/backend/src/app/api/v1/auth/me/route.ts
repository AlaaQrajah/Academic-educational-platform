import { NextRequest } from "next/server";
import { updateProfileSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler({ auth: true }, async ({ user }) => {
  const me = await authService.getMe(user!.sub);
  return ok(me);
});

export const PATCH = withHandler(
  { auth: true, bodySchema: updateProfileSchema },
  async ({ user, body }) => {
    const updated = await authService.updateProfile(user!.sub, body);
    return ok(updated, "تم تحديث الملف الشخصي بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
