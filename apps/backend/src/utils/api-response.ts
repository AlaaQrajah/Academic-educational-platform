import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiResponse, PaginationMeta } from "@repo/shared";

export function ok<T>(
  data: T,
  message?: string,
  meta?: PaginationMeta,
  status = 200,
  headers?: HeadersInit
) {
  const payload: ApiResponse<T> = {
    success: true,
    ...(message ? { message } : {}),
    data,
    ...(meta ? { meta } : {}),
  };
  return NextResponse.json(payload, { status, headers });
}

export function created<T>(data: T, message = "تم الإنشاء بنجاح", headers?: HeadersInit) {
  return ok(data, message, undefined, 201, headers);
}

export function fail(
  message: string,
  status = 400,
  code = "BAD_REQUEST",
  errors?: Record<string, string[]>,
  headers?: HeadersInit
) {
  const payload: ApiErrorResponse = {
    success: false,
    message,
    code,
    ...(errors ? { errors } : {}),
  };
  return NextResponse.json(payload, { status, headers });
}
