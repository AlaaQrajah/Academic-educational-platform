import { connectDB } from "@/config/db";
import { SessionModel } from "@/models";
import { logger } from "@/utils/logger";

export async function cleanupExpiredSessions() {
  await connectDB();
  const result = await SessionModel.deleteMany({
    expiresAt: { $lte: new Date() },
  });
  logger.info({ deletedCount: result.deletedCount }, "Cleaned up expired sessions");
  return result.deletedCount ?? 0;
}
