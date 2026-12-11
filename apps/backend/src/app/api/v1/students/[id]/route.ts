import { updateStudentSchema } from "@repo/shared";
import { studentService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: studentService as never,
  updateSchema: updateStudentSchema,
  resource: "students",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
