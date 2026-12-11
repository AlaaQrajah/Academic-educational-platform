import { updateCategorySchema } from "@repo/shared";
import { categoryService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: categoryService as never,
  updateSchema: updateCategorySchema,
  resource: "categories",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
