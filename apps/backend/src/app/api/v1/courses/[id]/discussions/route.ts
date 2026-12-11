import { NextRequest } from "next/server";
import { createLessonQuestionSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { discussionService } from "@/services/discussion.service";
import { created, ok } from "@/utils/api-response";

export const GET = withHandler({ auth: true }, async ({ req, params }) => {
  const lessonId = req.nextUrl.searchParams.get("lessonId") ?? undefined;
  const list = await discussionService.listByCourse(params.id!, lessonId);
  return ok(list);
});

export const POST = withHandler(
  { auth: true, bodySchema: createLessonQuestionSchema },
  async ({ params, body, user }) => {
    const item = await discussionService.askQuestion(
      params.id!,
      body.lessonId,
      body.question,
      user!
    );
    return created(item, "تم نشر سؤالك وسيتم إشعار المدرب");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
