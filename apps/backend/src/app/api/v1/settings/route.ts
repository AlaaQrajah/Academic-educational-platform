import { NextRequest } from "next/server";
import { platformSettingsSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { settingsService } from "@/services/crud.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler(
  { auth: true, permission: "settings:read" },
  async () => {
    const settings = await settingsService.get();
    return ok(settings);
  }
);

export const PATCH = withHandler(
  { auth: true, permission: "settings:manage", bodySchema: platformSettingsSchema },
  async ({ body, user }) => {
    const updated = await settingsService.update(body, user);
    return ok(updated, "تم حفظ إعدادات المنصة بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
