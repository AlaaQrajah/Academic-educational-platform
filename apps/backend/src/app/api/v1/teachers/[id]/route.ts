import { updateTeacherSchema } from "@repo/shared";
import { teacherService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: teacherService as never,
  updateSchema: updateTeacherSchema,
  resource: "teachers",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
