import { NextRequest } from "next/server";
import { twoFactorLoginSchema } from "@repo/shared";
import { env } from "@/config/env";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { bodySchema: twoFactorLoginSchema },
  async ({ req, body }) => {
    const result = await authService.verifyTwoFactorLogin(
      body.tempToken,
      body.code,
      {
        userAgent: req.headers.get("user-agent") ?? "",
        ip: req.headers.get("x-forwarded-for") ?? "",
      }
    );

    const response = ok(
      {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
      "تم تسجيل الدخول والتحقق الثنائي بنجاح"
    );

    response.cookies.set("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
