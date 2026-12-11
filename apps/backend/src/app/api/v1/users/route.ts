import { NextRequest } from "next/server";
import { z } from "zod";
import { adminCreateUserSchema, paginationQuerySchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { usersAdminService } from "@/services/admin-ops.service";
import { created, ok } from "@/utils/api-response";

const usersQuerySchema = paginationQuerySchema.extend({
  role: z.string().trim().optional().default("all"),
});

export const GET = withHandler(
  { auth: true, permission: "users:manage", querySchema: usersQuerySchema },
  async ({ query }) => {
    const res = await usersAdminService.list(query);
    return ok(res.docs, undefined, res.meta);
  }
);

export const POST = withHandler(
  { auth: true, permission: "users:manage", bodySchema: adminCreateUserSchema },
  async ({ body, user }) => {
    const createdUser = await usersAdminService.create(body, user);
    return created(createdUser, "تم إنشاء المستخدم بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
