import type { NextRequest } from "next/server";
import { z, type ZodTypeAny } from "zod";
import { bulkDeleteSchema, paginationQuerySchema } from "@repo/shared";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { created, ok } from "@/utils/api-response";

interface CrudService {
  list: (query: never) => Promise<{ docs: unknown[]; meta: unknown }>;
  getById: (id: string) => Promise<unknown>;
  create: (data: never, user: never) => Promise<unknown>;
  update: (id: string, data: never, user: never) => Promise<unknown>;
  remove: (id: string, user: never) => Promise<unknown>;
  bulkRemove?: (ids: string[], user: never) => Promise<unknown>;
}

export function createCollectionHandlers<
  TCreate extends ZodTypeAny,
  TQuery extends ZodTypeAny = typeof paginationQuerySchema,
>(config: {
  service: CrudService;
  createSchema: TCreate;
  querySchema?: TQuery;
  resource: string;
}) {
  const querySchema = (config.querySchema ?? paginationQuerySchema) as TQuery;

  const GET = withHandler(
    {
      auth: true,
      permission: `${config.resource}:read`,
      querySchema,
    },
    async ({ query }) => {
      const result = await config.service.list(query as never);
      return ok(result.docs, undefined, result.meta as never);
    }
  );

  const POST = withHandler(
    {
      auth: true,
      permission: `${config.resource}:manage`,
      bodySchema: config.createSchema,
    },
    async ({ body, user }) => {
      const item = await config.service.create(body as never, user as never);
      return created(item);
    }
  );

  const DELETE = config.service.bulkRemove
    ? withHandler(
        {
          auth: true,
          permission: `${config.resource}:manage`,
          bodySchema: bulkDeleteSchema,
        },
        async ({ body, user }) => {
          const result = await config.service.bulkRemove!(body.ids, user as never);
          return ok(result, "تم الحذف بنجاح");
        }
      )
    : undefined;

  const OPTIONS = async (req: NextRequest) => handleCorsPreflight(req);

  return { GET, POST, DELETE, OPTIONS };
}

export function createItemHandlers<TUpdate extends ZodTypeAny>(config: {
  service: CrudService;
  updateSchema: TUpdate;
  resource: string;
}) {
  const GET = withHandler(
    {
      auth: true,
      permission: `${config.resource}:read`,
    },
    async ({ params }) => {
      const item = await config.service.getById(params.id ?? "");
      return ok(item);
    }
  );

  const PATCH = withHandler(
    {
      auth: true,
      permission: `${config.resource}:manage`,
      bodySchema: config.updateSchema,
    },
    async ({ params, body, user }) => {
      const item = await config.service.update(params.id ?? "", body as never, user as never);
      return ok(item, "تم التحديث بنجاح");
    }
  );

  const DELETE = withHandler(
    {
      auth: true,
      permission: `${config.resource}:manage`,
    },
    async ({ params, user }) => {
      const item = await config.service.remove(params.id ?? "", user as never);
      return ok(item, "تم الحذف بنجاح");
    }
  );

  const OPTIONS = async (req: NextRequest) => handleCorsPreflight(req);

  return { GET, PATCH, DELETE, OPTIONS };
}

export const statusFilterQuerySchema = paginationQuerySchema.extend({
  status: z.string().trim().optional().default("all"),
  type: z.string().trim().optional().default("all"),
  format: z.string().trim().optional().default("all"),
  lowStock: z.string().trim().optional(),
});
