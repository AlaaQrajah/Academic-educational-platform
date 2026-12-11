import { updateCourseSchema } from "@repo/shared";
import { courseService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: courseService as never,
  updateSchema: updateCourseSchema,
  resource: "courses",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
