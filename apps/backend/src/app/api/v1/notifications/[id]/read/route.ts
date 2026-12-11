import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { notificationService } from "@/services/crud.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  { auth: true, permission: "notifications:read" },
  async ({ params }) => {
    const updated = await notificationService.markRead(params.id ?? "");
    return ok(updated, "تم تحديد الإشعار كمقروء");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
