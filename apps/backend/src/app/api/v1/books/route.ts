import { createBookSchema } from "@repo/shared";
import { bookService } from "@/services/crud.service";
import {
  createCollectionHandlers,
  statusFilterQuerySchema,
} from "@/utils/create-crud-handlers";

const handlers = createCollectionHandlers({
  service: bookService as never,
  createSchema: createBookSchema,
  querySchema: statusFilterQuerySchema,
  resource: "books",
});

export const GET = handlers.GET;
export const POST = handlers.POST;
export const OPTIONS = handlers.OPTIONS;
