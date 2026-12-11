import { createTeacherSchema } from "@repo/shared";
import { teacherService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: teacherService as never,
  createSchema: createTeacherSchema,
  querySchema: statusFilterQuerySchema,
  resource: "teachers",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
