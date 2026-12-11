import { NextRequest } from "next/server";
import { replyLessonQuestionSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { discussionService } from "@/services/discussion.service";
import { ok } from "@/utils/api-response";

export const POST = withHandler(
  { auth: true, bodySchema: replyLessonQuestionSchema },
  async ({ params, body, user }) => {
    const updated = await discussionService.replyQuestion(
      params.id!,
      params.questionId!,
      body.body,
      user!,
      body.isResolved
    );
    return ok(updated, "تم إضافة الرد بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
