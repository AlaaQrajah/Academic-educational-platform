import { createCourseSchema } from "@repo/shared";
import { courseService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: courseService as never,
  createSchema: createCourseSchema,
  querySchema: statusFilterQuerySchema,
  resource: "courses",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
