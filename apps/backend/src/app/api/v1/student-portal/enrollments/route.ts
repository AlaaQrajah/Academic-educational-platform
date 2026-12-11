import { NextRequest } from "next/server";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { ok } from "@/utils/api-response";

export const GET = withHandler(
  { auth: true, permission: "student:portal" },
  async ({ user }) => {
    const enrollments = await studentPortalService.listEnrollments(user!);
    return ok(enrollments);
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
