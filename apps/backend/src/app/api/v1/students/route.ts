import { createStudentSchema } from "@repo/shared";
import { studentService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: studentService as never,
  createSchema: createStudentSchema,
  querySchema: statusFilterQuerySchema,
  resource: "students",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const DELETE = handlers.DELETE!;
export const OPTIONS = handlers.OPTIONS;
