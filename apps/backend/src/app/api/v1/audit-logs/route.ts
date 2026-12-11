import { NextRequest } from "next/server";
import { z } from "zod";
import { paginationQuerySchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { auditLogsService } from "@/services/admin-ops.service";
import { ok } from "@/utils/api-response";

const auditQuerySchema = paginationQuerySchema.extend({
  entityType: z.string().trim().optional().default("all"),
});

export const GET = withHandler(
  { auth: true, permission: "audit:read", querySchema: auditQuerySchema },
  async ({ query }) => {
    const res = await auditLogsService.list(query);
    return ok(res.docs, undefined, res.meta);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
