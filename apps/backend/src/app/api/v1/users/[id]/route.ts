import { NextRequest } from "next/server";
import { adminUpdateUserSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { usersAdminService } from "@/services/admin-ops.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  { auth: true, permission: "users:manage", bodySchema: adminUpdateUserSchema },
  async ({ params, body, user }) => {
    const updated = await usersAdminService.update(params.id ?? "", body, user);
    return ok(updated, "تم تحديث بيانات المستخدم");
  }
);

export const DELETE = withHandler(
  { auth: true, permission: "users:manage" },
  async ({ params, user }) => {
    const res = await usersAdminService.remove(params.id ?? "", user);
    return ok(res, "تم حذف المستخدم");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
