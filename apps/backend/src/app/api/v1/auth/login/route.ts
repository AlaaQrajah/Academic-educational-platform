import { NextRequest } from "next/server";
import { loginSchema } from "@repo/shared";
import { env } from "@/config/env";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler({ bodySchema: loginSchema }, async ({ req, body }) => {
  const result = await authService.login(body, {
    userAgent: req.headers.get("user-agent") ?? "",
    ip: req.headers.get("x-forwarded-for") ?? "",
  });

  if (result.requiresTwoFactor) {
    return ok(
      {
        requiresTwoFactor: true,
        tempToken: result.tempToken,
      },
      "يرجى إدخال رمز التحقق الثنائي (2FA)"
    );
  }

  const response = ok(
    {
      requiresTwoFactor: false,
      user: result.user,
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    },
    "تم تسجيل الدخول بنجاح"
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
