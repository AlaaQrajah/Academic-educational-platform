import { NextRequest, NextResponse } from "next/server";
import { ZodError, type ZodTypeAny, type z } from "zod";
import { connectDB } from "@/config/db";
import { AppError } from "@/utils/api-error";
import { fail } from "@/utils/api-response";
import type { JwtPayload } from "@/utils/crypto";
import { captureServerException } from "@/utils/monitoring";
import { sanitizeObject } from "@/utils/sanitize";
import { authenticateRequest } from "./with-auth";
import { getCorsHeaders } from "./cors";
import { checkRateLimit } from "./with-rate-limit";

export interface HandlerOptions<
  TBody extends ZodTypeAny | undefined = undefined,
  TQuery extends ZodTypeAny | undefined = undefined,
> {
  auth?: boolean;
  permission?: string;
  bodySchema?: TBody;
  querySchema?: TQuery;
  skipDb?: boolean;
}

export interface HandlerContext<TBody, TQuery> {
  req: NextRequest;
  params: Record<string, string>;
  body: TBody;
  query: TQuery;
  user: JwtPayload | null;
}

type InferOrUndefined<T> = T extends ZodTypeAny ? z.infer<T> : undefined;

export function withHandler<
  TBody extends ZodTypeAny | undefined = undefined,
  TQuery extends ZodTypeAny | undefined = undefined,
>(
  options: HandlerOptions<TBody, TQuery>,
  handler: (
    ctx: HandlerContext<InferOrUndefined<TBody>, InferOrUndefined<TQuery>>
  ) => Promise<NextResponse>
) {
  return async (
    req: NextRequest,
    routeCtx: { params: Promise<Record<string, string>> }
  ): Promise<NextResponse> => {
    const corsHeaders = getCorsHeaders(req);

    try {
      await checkRateLimit(req);

      if (!options.skipDb) {
        await connectDB();
      }

      let user: JwtPayload | null = null;
      if (options.auth) {
        user = await authenticateRequest(req, options.permission);
      }

      let parsedBody: unknown = undefined;
      if (options.bodySchema) {
        let rawBody: unknown;
        try {
          rawBody = await req.json();
        } catch {
          throw AppError.badRequest("تنسيق البيانات المرسلة (JSON) غير صالح");
        }
        const sanitized = sanitizeObject(rawBody);
        parsedBody = options.bodySchema.parse(sanitized);
      }

      let parsedQuery: unknown = undefined;
      if (options.querySchema) {
        const searchParams = Object.fromEntries(req.nextUrl.searchParams.entries());
        parsedQuery = options.querySchema.parse(searchParams);
      }

      const resolvedParams = routeCtx?.params ? await routeCtx.params : {};

      const response = await handler({
        req,
        params: resolvedParams,
        body: parsedBody as InferOrUndefined<TBody>,
        query: parsedQuery as InferOrUndefined<TQuery>,
        user,
      });

      for (const [k, v] of Object.entries(corsHeaders)) {
        response.headers.set(k, v);
      }
      return response;
    } catch (error: unknown) {
      if (error instanceof AppError) {
        return fail(error.message, error.statusCode, error.code, error.errors, corsHeaders);
      }

      if (error instanceof ZodError) {
        const fieldErrors: Record<string, string[]> = {};
        for (const issue of error.issues) {
          const path = issue.path.join(".") || "root";
          fieldErrors[path] = fieldErrors[path] ?? [];
          fieldErrors[path].push(issue.message);
        }
        return fail(
          "فشل التحقق من صحة البيانات المدخلة",
          400,
          "VALIDATION_ERROR",
          fieldErrors,
          corsHeaders
        );
      }

      const mongoErr = error as { code?: number; name?: string; keyPattern?: Record<string, unknown> };
      if (mongoErr?.code === 11000) {
        const dupField = Object.keys(mongoErr.keyPattern ?? {})[0] ?? "field";
        return fail(
          `القيمة مستخدمة مسبقاً في حقل (${dupField})`,
          409,
          "DUPLICATE_KEY",
          undefined,
          corsHeaders
        );
      }

      if (mongoErr?.name === "CastError") {
        return fail("معرّف العنصر غير صالح", 400, "INVALID_ID", undefined, corsHeaders);
      }

      await captureServerException(error, {
        path: req.nextUrl.pathname,
        method: req.method,
      });
      return fail(
        "حدث خطأ داخلي في الخادم، يرجى المحاولة لاحقاً",
        500,
        "INTERNAL_ERROR",
        undefined,
        corsHeaders
      );
    }
  };
}
