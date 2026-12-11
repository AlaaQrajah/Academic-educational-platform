import { NextRequest } from "next/server";
import { submitQuizSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { studentPortalService } from "@/services/student-portal.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { auth: true, bodySchema: submitQuizSchema },
  async ({ params, body, user }) => {
    const result = await studentPortalService.submitCourseQuiz(
      user!,
      params.courseId!,
      body.answers
    );
    return ok(
      result,
      result.passed
        ? "تهانينا! لقد اجتزت الاختبار بنجاح"
        : "لم تصل للدرجة المطلوبة بعد، يمكنك المحاولة مجدداً"
    );
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
