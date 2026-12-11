import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { connectDB } from "@/config/db";
import { env } from "@/config/env";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { ok } from "@/utils/api-response";

export const GET = withHandler({ skipDb: true }, async () => {
  let dbStatus = "disconnected";
  let dbError: string | undefined;

  try {
    await connectDB();
    dbStatus = mongoose.connection.readyState === 1 ? "connected" : "connecting";
  } catch (err) {
    dbStatus = "error";
    dbError = err instanceof Error ? err.message : "Database connection error";
  }

  return ok({
    status: "ok",
    service: "cloudsoft-pro-backend",
    database: dbStatus,
    ...(dbError ? { dbError } : {}),
    envConfigured: {
      mongodbUri: Boolean(env.MONGODB_URI),
      jwtAccess: Boolean(env.JWT_ACCESS_SECRET),
      jwtRefresh: Boolean(env.JWT_REFRESH_SECRET),
    },
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
