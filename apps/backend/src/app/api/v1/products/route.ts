import { createProductSchema } from "@repo/shared";
import { productService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: productService as never,
  createSchema: createProductSchema,
  querySchema: statusFilterQuerySchema,
  resource: "products",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
