import { createOrderSchema } from "@repo/shared";
import { orderService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: orderService as never,
  createSchema: createOrderSchema,
  querySchema: statusFilterQuerySchema,
  resource: "orders",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
