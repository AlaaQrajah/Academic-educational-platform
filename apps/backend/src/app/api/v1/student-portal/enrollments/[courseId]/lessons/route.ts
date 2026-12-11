import { NextRequest } from "next/server";
import { toggleLessonSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  {
    auth: true,
    permission: "student:portal",
    bodySchema: toggleLessonSchema,
  },
  async ({ params, body, user }) => {
    const res = await studentPortalService.toggleLessonProgress(
      user!,
      params.courseId ?? "",
      body.lessonId,
      body.completed
    );
    return ok(res, "تم تحديث تقدم الدرس بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
