import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler({}, async ({ req }) => {
  const refreshToken = req.cookies.get("refreshToken")?.value;
  await authService.logout(refreshToken);

  const response = ok({ loggedOut: true }, "تم تسجيل الخروج بنجاح");
  response.cookies.delete("refreshToken");
  return response;
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
