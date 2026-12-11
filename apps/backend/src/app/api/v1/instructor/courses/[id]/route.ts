import { NextRequest } from "next/server";
import { updateCourseSchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { instructorService } from "@/services/instructor.service";
import { ok } from "@/utils/api-response";

export const PATCH = withHandler(
  { auth: true, permission: "instructor:portal", bodySchema: updateCourseSchema },
  async ({ params, body, user }) => {
    const updated = await instructorService.updateCourse(
      user!,
      params.id ?? "",
      body
    );
    return ok(updated, "تم تحديث الدورة والدروس بنجاح");
  }
);

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
