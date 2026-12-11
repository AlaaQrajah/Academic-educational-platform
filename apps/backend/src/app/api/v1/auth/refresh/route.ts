import { NextRequest } from "next/server";
import { env } from "@/config/env";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { authService } from "@/services/auth.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler({}, async ({ req }) => {
  let tokenFromBody = "";
  try {
    const json = (await req.json()) as { refreshToken?: string };
    tokenFromBody = json?.refreshToken ?? "";
  } catch {
    tokenFromBody = "";
  }

  const refreshToken = req.cookies.get("refreshToken")?.value || tokenFromBody;
  const result = await authService.refresh(refreshToken, {
    userAgent: req.headers.get("user-agent") ?? "",
    ip: req.headers.get("x-forwarded-for") ?? "",
  });

  const response = ok({
    user: result.user,
    accessToken: result.accessToken,
    refreshToken: result.refreshToken,
  });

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
