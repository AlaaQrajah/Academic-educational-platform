import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { connectDB } from "@/config/db";
import { handleCorsPreflight } from "@/middlewares/cors";
import { withHandler } from "@/middlewares/with-handler";
import { ok } from "@/utils/api-response";

export const GET = withHandler({ skipDb: true }, async () => {
  let dbStatus = "disconnected";
  try {
    await connectDB();
    dbStatus = mongoose.connection.readyState === 1 ? "connected" : "connecting";
  } catch {
    dbStatus = "error";
  }

  return ok({
    status: "ok",
    service: "cloudsoft-pro-backend",
    database: dbStatus,
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreflight(req);
}
