import { NextRequest } from "next/server";
import { registerSchema } from "@repo/shared";
import { env } from "@/config/env";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { created } from "@/utils/api-response";

export const POST = withHandler({ bodySchema: registerSchema }, async ({ req, body }) => {
  // Public self-registration is strictly scoped to student role
  const result = await authService.register(
    { ...body, role: "student" },
    {
      userAgent: req.headers.get("user-agent") ?? "",
      ip: req.headers.get("x-forwarded-for") ?? "",
    }
  );

  const response = created(
    {
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    "تم إنشاء الحساب بنجاح"
  );

  response.cookies.set("refreshToken", result.refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });

  return response;
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
