import { createCategorySchema } from "@repo/shared";
import { categoryService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: categoryService as never,
  createSchema: createCategorySchema,
  querySchema: statusFilterQuerySchema,
  resource: "categories",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
