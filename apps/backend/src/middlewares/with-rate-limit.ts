import type { NextRequest } from "next/server";
import { getRateLimiter } from "@/config/redis";
import { AppError } from "@/utils/api-error";

export async function checkRateLimit(req: NextRequest): Promise<void> {
  const limiter = getRateLimiter();
  if (!limiter) return;

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "127.0.0.1";

  const { success } = await limiter.limit(ip);
  if (!success) {
    throw AppError.tooManyRequests();
  }
}
