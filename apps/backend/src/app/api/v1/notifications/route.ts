import { NextRequest } from "next/server";
import { z } from "zod";
import { paginationQuerySchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { notificationService } from "@/services/crud.service";
import { ok } from "@/utils/api-response";

const notificationQuerySchema = paginationQuerySchema.extend({
  channel: z.string().trim().optional().default("all"),
  isRead: z.string().trim().optional(),
});

export const GET = withHandler(
  { auth: true, permission: "notifications:read", querySchema: notificationQuerySchema },
  async ({ query }) => {
    const res = await notificationService.list(query);
    return ok(res.docs, undefined, res.meta);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
