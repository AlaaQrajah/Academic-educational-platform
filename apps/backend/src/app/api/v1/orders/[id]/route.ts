import { updateOrderSchema } from "@repo/shared";
import { orderService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: orderService as never,
  updateSchema: updateOrderSchema,
  resource: "orders",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
