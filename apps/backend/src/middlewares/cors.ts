import { NextRequest, NextResponse } from "next/server";
import { env } from "@/config/env";

export function getCorsHeaders(req: NextRequest): HeadersInit {
  const origin = req.headers.get("origin");
  const allowedOrigin = env.FRONTEND_URL || "http://localhost:5173";
  const isAllowedOrigin =
    origin &&
    (origin === allowedOrigin ||
      origin.startsWith("http://localhost:") ||
      origin.endsWith(".vercel.app"));

  const resolvedOrigin = isAllowedOrigin ? origin : allowedOrigin;

  return {
    "Access-Control-Allow-Origin": resolvedOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Requested-With",
  };
}

export function handleCorsPreflight(req: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req),
  });
}
