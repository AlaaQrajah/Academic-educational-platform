import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { instructorService } from "@/services/instructor.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler(
  { auth: true, permission: "instructor:portal" },
  async ({ user }) => {
    const overview = await instructorService.getOverview(user!);
    return ok(overview);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
