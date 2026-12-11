import { NextRequest } from "next/server";
import { paginationQuerySchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { instructorService } from "@/services/instructor.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler(
  { auth: true, permission: "instructor:portal", querySchema: paginationQuerySchema },
  async ({ user, query }) => {
    const res = await instructorService.listStudents(user!, query);
    return ok(res.docs, undefined, res.meta);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
