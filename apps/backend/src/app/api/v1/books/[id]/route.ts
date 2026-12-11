import { updateBookSchema } from "@repo/shared";
import { bookService } from "@/services/crud.service";
import { createItemHandlers } from "@/utils/create-crud-handlers";

const handlers = createItemHandlers({
  service: bookService as never,
  updateSchema: updateBookSchema,
  resource: "books",
});

export const GET = handlers.GET;
export const PATCH = handlers.PATCH;
export const DELETE = handlers.DELETE;
export const OPTIONS = handlers.OPTIONS;
