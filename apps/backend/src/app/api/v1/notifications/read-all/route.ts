import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { notificationService } from "@/services/crud.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  { auth: true, permission: "notifications:read" },
  async () => {
    const res = await notificationService.markAllRead();
    return ok(res, "تم تحديد جميع الإشعارات كمقروءة");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
