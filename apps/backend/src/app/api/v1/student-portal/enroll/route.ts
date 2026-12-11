import { NextRequest } from "next/server";
import { studentEnrollSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  {
    auth: true,
    permission: "student:portal",
    bodySchema: studentEnrollSchema,
  },
  async ({ user, body }) => {
    const res = await studentPortalService.enrollInCourse(user!, body.courseId);
    return ok(res, "تم تسجيلك في الدورة بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
