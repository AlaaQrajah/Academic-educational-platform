import { NextRequest } from "next/server";
import { createCourseSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { instructorService } from "@/services/instructor.service";
import { created, ok } from "@/utils/api-response";
import { statusFilterQuerySchema } from "@/utils/create-crud-handlers";

export const GET = withHandler(
  { auth: true, permission: "instructor:portal", querySchema: statusFilterQuerySchema },
  async ({ user, query }) => {
    const res = await instructorService.listCourses(user!, query);
    return ok(res.docs, undefined, res.meta);
  }
);

export const POST = withHandler(
  {
    auth: true,
    permission: "instructor:portal",
    bodySchema: createCourseSchema.omit({ teacherId: true }),
  },
  async ({ user, body }) => {
    const course = await instructorService.createCourse(user!, body);
    return created(course, "تم إنشاء الدورة بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
